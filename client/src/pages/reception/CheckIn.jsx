import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronLeft,
  IdCard,
  LogIn,
  Printer,
  Search,
  UserPlus,
  UserRoundCheck,
  Users,
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import SearchInput from '../../components/ui/SearchInput';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import VisitorForm from '../../components/visitors/VisitorForm';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PURPOSE_OPTIONS, translateOption } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

function VisitorOption({ visitor, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(visitor)}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
        active
          ? 'border-navy-500 bg-navy-50/60 ring-1 ring-inset ring-navy-400 dark:border-navy-400 dark:bg-navy-900/50'
          : 'border-slate-200 bg-white hover:border-navy-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-500 dark:hover:bg-slate-800/60'
      }`}
    >
      <Avatar name={visitor.fullName} src={visitor.photo} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
          {visitor.fullName}
        </span>
        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
          {visitor.phone}
          {visitor.organization ? ` · ${visitor.organization}` : ''}
        </span>
      </span>
      {active ? (
        <BadgeCheck className="h-5 w-5 shrink-0 text-navy-600 dark:text-gold-400" />
      ) : (
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
      )}
    </button>
  );
}

export default function CheckIn() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedId = params.get('visitorId');

  const [search, setSearch] = useState('');
  const [listLoading, setListLoading] = useState(false);
  const [visitorList, setVisitorList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);
  const [form, setForm] = useState({ staffId: '', department: '', purposeChoice: '', purposeOther: '', badgeNumber: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/departments'), api.get('/staff/options')])
      .then(([deptRes, staffRes]) => {
        setDepartments(deptRes.data.data);
        setStaffOptions(staffRes.data.data);
      })
      .catch(() => toast.error(t('reception.couldNotLoadStaff'), t('reception.couldNotLoadStaffMessage')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;
    setListLoading(true);
    const timer = setTimeout(() => {
      api
        .get('/visitors', { params: { limit: search ? 8 : 6, search: search || undefined } })
        .then(({ data }) => {
          if (!cancelled) setVisitorList(data.data);
        })
        .catch(() => {
          if (!cancelled) setVisitorList([]);
        })
        .finally(() => {
          if (!cancelled) setListLoading(false);
        });
    }, search ? 320 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    if (!preselectedId) return undefined;
    let cancelled = false;
    setDetailLoading(true);
    api
      .get(`/visitors/${preselectedId}`)
      .then(({ data }) => {
        if (!cancelled) setSelected(data.data);
      })
      .catch(() => {
        if (!cancelled) toast.error(t('reception.visitorNotFound'), t('reception.visitorNotFoundMessage'));
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedId]);

  const selectVisitor = async (visitor) => {
    setSelected(visitor);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/visitors/${visitor._id}`);
      setSelected(data.data);
    } catch {
      // The summary from the list is enough to continue.
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreate = async (payload) => {
    setCreating(true);
    try {
      const { data } = await api.post('/visitors', payload);
      toast.success(
        t('reception.visitorRegistered'),
        t('reception.visitorReadyForCheckIn', { name: data.data.fullName })
      );
      setCreateOpen(false);
      selectVisitor(data.data);
    } catch (error) {
      toast.error(t('reception.registrationFailed'), getErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  const handleStaffChange = (event) => {
    const staffId = event.target.value;
    const staff = staffOptions.find((item) => item._id === staffId);
    const departmentId = staff?.department?._id || staff?.department || '';
    setForm((current) => ({ ...current, staffId, department: departmentId || current.department }));
    setErrors((current) => ({ ...current, staffId: undefined, department: undefined }));
  };

  const purpose = useMemo(
    () => (form.purposeChoice === '__other__' ? form.purposeOther.trim() : form.purposeChoice),
    [form.purposeChoice, form.purposeOther]
  );

  const staffByDepartment = useMemo(() => {
    const groups = new Map();
    staffOptions.forEach((staff) => {
      const id = staff.department?._id || staff.department || 'unassigned';
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(staff);
    });
    return groups;
  }, [staffOptions]);

  const insideNow = selected?.stats?.insideNow || 0;

  const submit = async (event) => {
    event.preventDefault();
    if (!selected) {
      toast.error(t('reception.selectAVisitor'), t('reception.selectAVisitorMessage'));
      return;
    }
    const next = {};
    if (!form.staffId) next.staffId = t('reception.errorStaffRequired');
    if (!form.department) next.department = t('reception.errorDepartmentRequired');
    if (purpose.length < 3) next.purpose = t('reception.errorPurposeRequired');
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/visits/check-in', {
        visitorId: selected._id,
        staffId: form.staffId,
        department: form.department,
        purpose,
        badgeNumber: form.badgeNumber.trim() || undefined,
      });
      setResult({ visit: data.data, staffNotified: data.meta?.staffNotified });
      toast.success(t('reception.visitorCheckedIn'), t('reception.visitorCheckedInToast'));
    } catch (error) {
      toast.error(t('reception.checkInFailed'), getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setResult(null);
    setSelected(null);
    setSearch('');
    setForm({ staffId: '', department: '', purposeChoice: '', purposeOther: '', badgeNumber: '' });
    setErrors({});
  };

  if (result) {
    const visit = result.visit;
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow={t('reception.dashboardEyebrow')}
          title={t('reception.checkedInTitle')}
          description={t('reception.checkedInDescription')}
        />
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <Card>
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t('reception.isCheckedIn', { name: visit.visitorId?.fullName })}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {t('reception.checkedInAtExpected', {
                    time: formatDateTime(visit.checkInAt),
                    department: visit.department?.name || '—',
                  })}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('reception.visitReference')}
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">{visit.visitReference}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('reception.badgeNumber')}
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">{visit.badgeNumber}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('common.host')}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {visit.staffId?.fullName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{visit.staffId?.jobTitle}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('reception.hostNotified')}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {result.staffNotified ? t('reception.hostNotifiedYes') : t('reception.hostNotifiedNo')}
                </p>
              </div>
            </div>

            {visit.purpose && (
              <div className="mt-4 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('common.purpose')}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{visit.purpose}</p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button onClick={() => navigate(`/visits/${visit._id}/badge`)}>
                <Printer className="h-4 w-4" /> {t('reception.printBadge')}
              </Button>
              <Button variant="outline" onClick={resetAll}>
                <LogIn className="h-4 w-4" /> {t('reception.nextVisitor')}
              </Button>
              <Link to="/active-visitors">
                <Button variant="ghost" className="w-full">
                  <Users className="h-4 w-4" /> {t('reception.activeVisitors')}
                </Button>
              </Link>
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {t('reception.remindVisitor')}
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <li>• {t('reception.remindTip1')}</li>
              <li>• {t('reception.remindTip2')}</li>
              <li>• {t('reception.remindTip3')}</li>
              <li>• {t('reception.remindTip4')}</li>
            </ul>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('reception.dashboardEyebrow')}
        title={t('reception.actionCheckInTitle')}
        description={t('reception.checkInDescription')}
        actions={
          <Button variant="outline" onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" /> {t('reception.newVisitor')}
          </Button>
        }
      />

      <div className="grid min-w-0 gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <Card padded={false} className="min-w-0 h-fit">
          <div className="border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t('reception.stepVisitor')}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-gold-400"
              >
                <UserPlus className="h-3.5 w-3.5" /> {t('reception.registerNew')}
              </button>
            </div>
            <div className="mt-3">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={t('reception.searchVisitorPlaceholder')}
                className="sm:max-w-none"
              />
            </div>
          </div>

          <div className="max-h-[520px] space-y-2 overflow-y-auto p-3">
            {selected && (
              <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3 dark:border-navy-700 dark:bg-navy-900/40">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-600 dark:text-navy-300">
                  {t('reception.selectedVisitor')}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <Avatar name={selected.fullName} src={selected.photo} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {selected.fullName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {selected.phone}
                      {selected.organization ? ` · ${selected.organization}` : ''}
                    </p>
                  </div>
                  {detailLoading ? (
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{t('reception.checking')}</span>
                  ) : insideNow > 0 ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                      <AlertTriangle className="h-3 w-3" /> {t('reception.stillInside')}
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                      {t('reception.readyToCheckIn')}
                    </span>
                  )}
                </div>
              </div>
            )}

            {listLoading ? (
              <InlineLoader label={t('reception.searchingVisitors')} className="py-10" />
            ) : visitorList.length === 0 ? (
              <EmptyState
                icon={Search}
                title={search ? t('reception.noVisitorFound') : t('reception.noVisitorsYet')}
                message={search ? t('reception.noVisitorFoundMessage') : t('reception.noVisitorsYetMessage')}
                action={
                  <Button size="sm" onClick={() => setCreateOpen(true)}>
                    <UserPlus className="h-4 w-4" /> {t('reception.registerTitle')}
                  </Button>
                }
              />
            ) : (
              <>
                {!search && (
                  <p className="px-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    {t('reception.recentlyRegistered')}
                  </p>
                )}
                {visitorList.map((visitor) => (
                  <VisitorOption
                    key={visitor._id}
                    visitor={visitor}
                    active={selected?._id === visitor._id}
                    onSelect={selectVisitor}
                  />
                ))}
              </>
            )}
          </div>
        </Card>

        <Card className="min-w-0">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t('reception.stepHostDetails')}
              </h2>
              {selected && (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t('reception.visitingFor', { name: selected.fullName })}
                </span>
              )}
            </div>

            {insideNow > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {t('reception.openVisitWarning')}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t('reception.selectStaffMember')}
                required
                value={form.staffId}
                onChange={handleStaffChange}
                error={errors.staffId}
              >
                <option value="">{t('reception.selectStaffMember')}</option>
                {[...staffByDepartment.entries()].map(([departmentId, people]) => {
                  const dept = departments.find((item) => item._id === departmentId);
                  return (
                    <optgroup key={departmentId} label={dept?.name || t('reception.other')}>
                      {people.map((staff) => (
                        <option key={staff._id} value={staff._id}>
                          {staff.fullName} — {staff.jobTitle}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </Select>

              <Select
                label={t('common.department')}
                required
                value={form.department}
                onChange={(event) => {
                  setForm((current) => ({ ...current, department: event.target.value }));
                  setErrors((current) => ({ ...current, department: undefined }));
                }}
                error={errors.department}
              >
                <option value="">{t('reception.selectDepartment')}</option>
                {departments
                  .filter((dept) => dept.isActive !== false)
                  .map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
              </Select>

              <Select
                label={t('reception.purposeOfVisit')}
                required
                value={form.purposeChoice}
                onChange={(event) => {
                  setForm((current) => ({ ...current, purposeChoice: event.target.value }));
                  setErrors((current) => ({ ...current, purpose: undefined }));
                }}
                error={errors.purpose}
                className="sm:col-span-2"
              >
                <option value="">{t('reception.selectPurpose')}</option>
                {PURPOSE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {translateOption(t, 'purposes', option)}
                  </option>
                ))}
                <option value="__other__">{translateOption(t, 'purposes', 'Other — describe below')}</option>
              </Select>

              {form.purposeChoice === '__other__' && (
                <Input
                  label={t('reception.describePurpose')}
                  required
                  value={form.purposeOther}
                  onChange={(event) => {
                    setForm((current) => ({ ...current, purposeOther: event.target.value }));
                    setErrors((current) => ({ ...current, purpose: undefined }));
                  }}
                  placeholder={t('reception.describePurposePlaceholder')}
                  className="sm:col-span-2"
                  maxLength={300}
                  error={errors.purpose}
                />
              )}

              <Input
                label={t('reception.badgeNumberOptional')}
                value={form.badgeNumber}
                onChange={(event) => setForm((current) => ({ ...current, badgeNumber: event.target.value }))}
                placeholder={t('reception.badgeNumberPlaceholder')}
                maxLength={30}
                hint={t('reception.badgeNumberHint')}
                className="sm:col-span-2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('reception.checkInNote')}</p>
              <div className="flex gap-2">
                <Link to="/active-visitors">
                  <Button variant="ghost" type="button" className="hidden sm:inline-flex">
                    <ChevronLeft className="h-4 w-4" /> {t('reception.activeVisitors')}
                  </Button>
                </Link>
                <Button type="submit" loading={submitting} disabled={!selected || insideNow > 0}>
                  <LogIn className="h-4 w-4" /> {t('reception.checkInVisitor')}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: UserRoundCheck,
            title: t('reception.tipVerifyTitle'),
            text: t('reception.tipVerifyText'),
          },
          { icon: Building2, title: t('reception.tipHostTitle'), text: t('reception.tipHostText') },
          { icon: IdCard, title: t('reception.tipBadgeTitle'), text: t('reception.tipBadgeText') },
        ].map((tip) => {
          const Icon = tip.icon;
          return (
            <div
              key={tip.title}
              className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-navy-700 dark:bg-slate-800 dark:text-gold-400">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{tip.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">{tip.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('reception.registerNewVisitorTitle')}
        description={t('reception.registerNewVisitorDescription')}
        size="lg"
      >
        <VisitorForm
          onSubmit={handleCreate}
          submitting={creating}
          allowPhotos
          submitLabel={t('reception.registerAndSelect')}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
