import { useEffect, useMemo, useState } from 'react';
import { KeyRound, Pencil, Plus, RefreshCw, ShieldCheck, UserX } from 'lucide-react';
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
import { RoleBadge } from '../../components/ui/StatusBadges';
import usePagedList from '../../hooks/usePagedList';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY = { fullName: '', email: '', password: '', role: 'RECEPTIONIST', staffId: '', isActive: true };

export default function Users() {
  const toast = useToast();
  const { t } = useI18n();
  const { user: currentUser } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [staffOptions, setStaffOptions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, loading, error, refetch } = usePagedList('/users', {
    page,
    limit: 10,
    search: search || undefined,
    role: role || undefined,
    isActive: activeFilter || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [search, role, activeFilter]);

  useEffect(() => {
    api
      .get('/staff', { params: { limit: 100 } })
      .then(({ data: response }) => setStaffOptions(response.data))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (account) => {
    setEditing(account);
    setForm({
      fullName: account.fullName,
      email: account.email,
      password: '',
      role: account.role,
      staffId: account.staffId?.id || '',
      isActive: account.isActive,
    });
    setErrors({});
    setModalOpen(true);
  };

  const availableStaff = useMemo(
    () => staffOptions.filter((staff) => !staff.userId || staff.userId._id === form.staffId || staff._id === form.staffId),
    [staffOptions, form.staffId]
  );

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (String(form.fullName).trim().length < 2) next.fullName = t('admin.users.errorFullName');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('admin.users.errorEmail');
    if (!editing && form.password.length < 8) next.password = t('admin.users.errorPasswordNew');
    if (editing && form.password && form.password.length < 8) next.password = t('admin.users.errorPasswordShort');
    if (form.role === 'STAFF' && !form.staffId) next.staffId = t('admin.users.errorStaff');
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        role: form.role,
        staffId: form.role === 'STAFF' ? form.staffId : null,
      };
      if (form.password) payload.password = form.password;

      if (editing) {
        payload.isActive = form.isActive;
        await api.patch(`/users/${editing.id}`, payload);
        toast.success(
          t('admin.users.toastUpdated'),
          t('admin.users.toastUpdatedText', { name: payload.fullName })
        );
      } else {
        await api.post('/users', payload);
        toast.success(
          t('admin.users.toastCreated'),
          t('admin.users.toastCreatedText', {
            name: payload.fullName,
            role: t('roles.' + payload.role),
          })
        );
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(t('admin.users.toastSaveError'), getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.administration')}
        title={t('admin.users.title')}
        description={t('admin.users.description')}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> {t('admin.users.newAccount')}
            </Button>
          </>
        }
      />

      <Card padded={false}>
        <div className="grid gap-2.5 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px]">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t('admin.users.searchPlaceholder')}
            className="sm:max-w-md"
          />
          <Select value={role} onChange={(event) => setRole(event.target.value)} aria-label={t('admin.users.filterRole')}>
            <option value="">{t('admin.users.allRoles')}</option>
            <option value="ADMIN">{t('admin.users.roleAdmins')}</option>
            <option value="RECEPTIONIST">{t('admin.users.roleReceptionists')}</option>
            <option value="STAFF">{t('admin.users.roleStaff')}</option>
          </Select>
          <Select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
            aria-label={t('admin.users.filterStatus')}
          >
            <option value="">{t('admin.users.allStatuses')}</option>
            <option value="true">{t('admin.users.activeAccounts')}</option>
            <option value="false">{t('admin.users.deactivated')}</option>
          </Select>
        </div>

        {loading ? (
          <InlineLoader label={t('admin.users.loadingAccounts')} />
        ) : error ? (
          <EmptyState
            icon={ShieldCheck}
            title={t('admin.users.loadErrorTitle')}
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
                  <Th>{t('admin.users.colAccount')}</Th>
                  <Th>{t('admin.users.colRole')}</Th>
                  <Th>{t('admin.users.colLinkedStaff')}</Th>
                  <Th>{t('admin.users.colStatus')}</Th>
                  <Th>{t('admin.users.colCreated')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={6}
                    title={t('admin.users.noAccountsTitle')}
                    message={t('admin.users.noAccountsText')}
                  />
                ) : (
                  data.map((account) => (
                    <tr key={account.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={account.fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {account.fullName}
                              {account.id === currentUser?.id && (
                                <span className="ml-2 rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-semibold text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
                                  {t('admin.users.you')}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-400 dark:text-slate-500">{account.email}</p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <RoleBadge role={account.role}>{t('roles.' + account.role)}</RoleBadge>
                      </Td>
                      <Td>
                        {account.staffId?.fullName ? (
                          <div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{account.staffId.fullName}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              {[account.staffId.jobTitle, account.staffId.department].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">{t('admin.users.notLinked')}</span>
                        )}
                      </Td>
                      <Td>
                        <Badge
                          className={
                            account.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30'
                              : 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-400/20 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-600/40'
                          }
                          dot
                          dotClass={account.isActive ? 'bg-emerald-500' : 'bg-slate-400'}
                        >
                          {account.isActive ? t('admin.users.statusValueActive') : t('admin.users.statusValueDeactivated')}
                        </Badge>
                      </Td>
                      <Td>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{formatDate(account.createdAt)}</span>
                      </Td>
                      <Td>
                        <div className="flex items-center justify-end">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(account)}>
                            <Pencil className="h-4 w-4" /> {t('common.edit')}
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
            <Pagination meta={meta} onPageChange={setPage} noun={t('admin.users.paginationNoun')} />
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('admin.users.editTitle') : t('admin.users.createTitle')}
        description={editing ? t('admin.users.editDescription') : t('admin.users.createDescription')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="user-account-form" loading={saving}>
              {editing ? t('admin.users.actionSave') : t('admin.users.actionCreate')}
            </Button>
          </>
        }
      >
        <form id="user-account-form" onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('admin.users.fieldFullName')}
              required
              value={form.fullName}
              onChange={setField('fullName')}
              error={errors.fullName}
            />
            <Input
              label={t('admin.users.fieldEmail')}
              type="email"
              required
              value={form.email}
              onChange={setField('email')}
              error={errors.email}
              autoComplete="off"
            />
            <Select label={t('admin.users.fieldRole')} required value={form.role} onChange={setField('role')}>
              <option value="ADMIN">{t('roles.ADMIN')}</option>
              <option value="RECEPTIONIST">{t('roles.RECEPTIONIST')}</option>
              <option value="STAFF">{t('roles.STAFF')}</option>
            </Select>
            <Input
              label={editing ? t('admin.users.labelNewPassword') : t('admin.users.labelPassword')}
              type="password"
              icon={KeyRound}
              value={form.password}
              onChange={setField('password')}
              error={errors.password}
              placeholder={
                editing ? t('admin.users.placeholderKeepCurrent') : t('admin.users.placeholderMinPassword')
              }
              autoComplete="new-password"
              required={!editing}
            />
          </div>

          {form.role === 'STAFF' && (
            <Select
              label={t('admin.users.fieldLinkedStaff')}
              required
              value={form.staffId}
              onChange={setField('staffId')}
              error={errors.staffId}
            >
              <option value="">{t('admin.users.chooseStaff')}</option>
              {availableStaff.map((staff) => (
                <option key={staff._id} value={staff._id}>
                  {t('admin.users.staffOption', {
                    name: staff.fullName,
                    jobTitle: staff.jobTitle,
                    department: staff.department?.name || t('admin.users.noDepartment'),
                  })}
                </option>
              ))}
            </Select>
          )}

          {form.role === 'STAFF' && !availableStaff.length && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {t('admin.users.noAvailableStaff')}
            </p>
          )}

          {editing && (
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={setField('isActive')}
                disabled={editing.id === currentUser?.id}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500 dark:border-slate-600 dark:bg-slate-800"
              />
              <span>
                <span className="block font-medium text-slate-800 dark:text-slate-100">
                  {t('admin.users.isActiveLabel')}
                </span>
                {t('admin.users.isActiveHelp')}
                {editing.id === currentUser?.id && (
                  <span className="mt-1 flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                    <UserX className="h-3.5 w-3.5" /> {t('admin.users.cannotDeactivateSelf')}
                  </span>
                )}
              </span>
            </label>
          )}

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('admin.users.passwordsNote')}</p>
        </form>
      </Modal>
    </div>
  );
}
