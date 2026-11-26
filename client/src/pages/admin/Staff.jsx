import { useEffect, useState } from 'react';
import { IdCard, KeyRound, Pencil, Plus, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import usePagedList from '../../hooks/usePagedList';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY = {
  fullName: '',
  email: '',
  phone: '',
  department: '',
  jobTitle: '',
  createAccount: false,
  accountPassword: '',
  isActive: true,
};

export default function StaffManagement() {
  const toast = useToast();
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, loading, error, refetch } = usePagedList('/staff', {
    page,
    limit: 10,
    search: search || undefined,
    department: department || undefined,
    isActive: activeFilter || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [search, department, activeFilter]);

  useEffect(() => {
    api
      .get('/departments')
      .then(({ data: response }) => setDepartments(response.data))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (staff) => {
    setEditing(staff);
    setForm({
      fullName: staff.fullName,
      email: staff.email,
      phone: staff.phone,
      department: staff.department?._id || '',
      jobTitle: staff.jobTitle,
      createAccount: false,
      accountPassword: '',
      isActive: staff.isActive,
    });
    setErrors({});
    setModalOpen(true);
  };

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (String(form.fullName).trim().length < 2) next.fullName = t('admin.staff.errorFullName');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('admin.staff.errorEmail');
    if (!/^\+?[0-9\s()-]{7,20}$/.test(form.phone.trim())) next.phone = t('admin.staff.errorPhone');
    if (!form.department) next.department = t('admin.staff.errorDepartment');
    if (String(form.jobTitle).trim().length < 2) next.jobTitle = t('admin.staff.errorJobTitle');
    if (!editing && form.createAccount && form.accountPassword.length < 8) {
      next.accountPassword = t('admin.staff.errorPassword');
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        department: form.department,
        jobTitle: form.jobTitle.trim(),
      };
      if (editing) {
        payload.isActive = form.isActive;
        await api.patch(`/staff/${editing._id}`, payload);
        toast.success(
          t('admin.staff.toastUpdated'),
          t('admin.staff.toastUpdatedText', { name: payload.fullName })
        );
      } else {
        await api.post('/staff', {
          ...payload,
          createAccount: form.createAccount,
          ...(form.createAccount ? { accountPassword: form.accountPassword } : {}),
        });
        toast.success(
          t('admin.staff.toastCreated'),
          form.createAccount ? t('admin.staff.toastCreatedAccount') : t('admin.staff.toastCreatedProfile')
        );
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(t('admin.staff.toastSaveError'), getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.administration')}
        title={t('admin.staff.title')}
        description={t('admin.staff.description')}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> {t('admin.staff.addStaff')}
            </Button>
          </>
        }
      />

      <Card padded={false}>
        <div className="grid gap-2.5 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-[1fr_200px_180px]">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t('admin.staff.searchPlaceholder')}
            className="sm:max-w-md"
          />
          <Select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            aria-label={t('admin.staff.filterDepartment')}
          >
            <option value="">{t('admin.staff.allDepartments')}</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </Select>
          <Select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
            aria-label={t('admin.staff.filterStatus')}
          >
            <option value="">{t('admin.staff.allStatuses')}</option>
            <option value="true">{t('admin.staff.activeStaff')}</option>
            <option value="false">{t('admin.staff.inactiveStaff')}</option>
          </Select>
        </div>

        {loading ? (
          <InlineLoader label={t('admin.staff.loading')} />
        ) : error ? (
          <EmptyState
            icon={IdCard}
            title={t('admin.staff.loadErrorTitle')}
            message={getErrorMessage(error)}
            action={
              <Button variant="outline" onClick={refetch}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>{t('admin.staff.colStaff')}</Th>
                  <Th>{t('admin.staff.colDepartment')}</Th>
                  <Th>{t('admin.staff.colJobTitle')}</Th>
                  <Th>{t('admin.staff.colAccount')}</Th>
                  <Th>{t('admin.staff.colStatus')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={6}
                    icon={IdCard}
                    title={t('admin.staff.noStaffTitle')}
                    message={t('admin.staff.noStaffText')}
                  />
                ) : (
                  data.map((staff) => (
                    <tr key={staff._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={staff.fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {staff.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                              {staff.email} · {staff.phone}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <span className="text-sm text-slate-700 dark:text-slate-300">{staff.department?.name || '—'}</span>
                      </Td>
                      <Td>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{staff.jobTitle}</span>
                      </Td>
                      <Td>
                        {staff.userId ? (
                          <div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{staff.userId.email}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              {staff.userId.isActive ? t('admin.staff.activeLogin') : t('admin.staff.loginDeactivated')}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">{t('admin.staff.noAccount')}</span>
                        )}
                      </Td>
                      <Td>
                        <Badge
                          className={
                            staff.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30'
                              : 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-400/20 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-600/40'
                          }
                          dot
                          dotClass={staff.isActive ? 'bg-emerald-500' : 'bg-slate-400'}
                        >
                          {staff.isActive ? t('admin.staff.statusValueActive') : t('admin.staff.statusValueInactive')}
                        </Badge>
                      </Td>
                      <Td>
                        <div className="flex items-center justify-end">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(staff)}>
                            <Pencil className="h-4 w-4" /> {t('common.edit')}
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
            <Pagination meta={meta} onPageChange={setPage} noun={t('admin.staff.paginationNoun')} />
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('admin.staff.editTitle') : t('admin.staff.createTitle')}
        description={editing ? t('admin.staff.editDescription') : t('admin.staff.createDescription')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="staff-form" loading={saving}>
              {editing ? t('admin.staff.actionSave') : t('admin.staff.addStaff')}
            </Button>
          </>
        }
      >
        <form id="staff-form" onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('admin.staff.fieldFullName')}
              required
              value={form.fullName}
              onChange={setField('fullName')}
              error={errors.fullName}
            />
            <Input
              label={t('admin.staff.fieldEmail')}
              type="email"
              required
              value={form.email}
              onChange={setField('email')}
              error={errors.email}
              autoComplete="off"
            />
            <Input
              label={t('admin.staff.fieldPhone')}
              required
              value={form.phone}
              onChange={setField('phone')}
              error={errors.phone}
              placeholder="+250 788 000 000"
            />
            <Input
              label={t('admin.staff.fieldJobTitle')}
              required
              value={form.jobTitle}
              onChange={setField('jobTitle')}
              error={errors.jobTitle}
              placeholder={t('admin.staff.jobTitlePlaceholder')}
            />
            <Select
              label={t('admin.staff.fieldDepartment')}
              required
              value={form.department}
              onChange={setField('department')}
              error={errors.department}
              className="sm:col-span-2"
            >
              <option value="">{t('admin.staff.chooseDepartment')}</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </Select>
          </div>

          {!editing ? (
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.createAccount}
                  onChange={setField('createAccount')}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500 dark:border-slate-600 dark:bg-slate-800"
                />
                <span>
                  <span className="block font-medium text-slate-800 dark:text-slate-100">
                    {t('admin.staff.createAccountLabel')}
                  </span>
                  {t('admin.staff.createAccountHelp')}
                </span>
              </label>
              {form.createAccount && (
                <div className="mt-3">
                  <Input
                    label={t('admin.staff.fieldTempPassword')}
                    type="password"
                    icon={KeyRound}
                    value={form.accountPassword}
                    onChange={setField('accountPassword')}
                    error={errors.accountPassword}
                    placeholder={t('admin.users.placeholderMinPassword')}
                    autoComplete="new-password"
                    hint={t('admin.staff.tempPasswordHint')}
                  />
                </div>
              )}
            </div>
          ) : (
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={setField('isActive')}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500 dark:border-slate-600 dark:bg-slate-800"
              />
              <span>
                <span className="block font-medium text-slate-800 dark:text-slate-100">
                  {t('admin.staff.isActiveLabel')}
                </span>
                {t('admin.staff.isActiveHelp')}
                {editing?.userId && (
                  <span className="mt-1 block text-xs text-amber-700 dark:text-amber-300">
                    {t('admin.staff.deactivateWarning')}
                  </span>
                )}
              </span>
            </label>
          )}

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('admin.staff.scopeNote')}</p>
        </form>
      </Modal>
    </div>
  );
}
