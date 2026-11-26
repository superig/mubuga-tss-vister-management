import { useCallback, useEffect, useState } from 'react';
import { Building2, Pencil, Plus, RefreshCw, Trash2, Users } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY = { name: '', description: '', isActive: true };

export default function Departments() {
  const toast = useToast();
  const { t } = useI18n();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/departments');
      setDepartments(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    setForm({ name: dept.name, description: dept.description || '', isActive: dept.isActive });
    setErrors({});
    setModalOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (String(form.name).trim().length < 2) next.name = t('admin.departments.errorName');
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/departments/${editing._id}`, {
          name: form.name.trim(),
          description: form.description.trim(),
          isActive: form.isActive,
        });
        toast.success(
          t('admin.departments.toastUpdated'),
          t('admin.departments.toastUpdatedText', { name: form.name.trim() })
        );
      } else {
        await api.post('/departments', {
          name: form.name.trim(),
          description: form.description.trim(),
          isActive: form.isActive,
        });
        toast.success(
          t('admin.departments.toastCreated'),
          t('admin.departments.toastCreatedText', { name: form.name.trim() })
        );
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(t('admin.departments.toastSaveError'), getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/departments/${deleting._id}`);
      toast.success(
        t('admin.departments.toastDeleted'),
        t('admin.departments.toastDeletedText', { name: deleting.name })
      );
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(t('admin.departments.toastDeleteError'), getErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalStaff = departments.reduce((sum, dept) => sum + (dept.staffCount || 0), 0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.administration')}
        title={t('admin.departments.title')}
        description={t('admin.departments.description')}
        actions={
          <>
            <Button variant="outline" onClick={load}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> {t('admin.departments.newDepartment')}
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.departments.statTotal')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{departments.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.departments.statActive')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {departments.filter((dept) => dept.isActive).length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.departments.statStaff')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{totalStaff}</p>
          </div>
        </Card>
      </div>

      {loading ? (
        <Card>
          <InlineLoader label={t('admin.departments.loading')} />
        </Card>
      ) : error ? (
        <Card>
          <EmptyState
            icon={Building2}
            title={t('admin.departments.loadErrorTitle')}
            message={error}
            action={
              <Button variant="outline" onClick={load}>
                {t('common.retry')}
              </Button>
            }
          />
        </Card>
      ) : !departments.length ? (
        <Card>
          <EmptyState
            icon={Building2}
            title={t('admin.departments.emptyTitle')}
            message={t('admin.departments.emptyText')}
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> {t('admin.departments.createDepartment')}
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept._id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{dept.name}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {dept.staffCount === 1
                        ? t('admin.departments.staffCount', { count: dept.staffCount })
                        : t('admin.departments.staffCountPlural', { count: dept.staffCount || 0 })}
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    dept.isActive
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30'
                      : 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-400/20 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-600/40'
                  }
                >
                  {dept.isActive ? t('admin.departments.statusValueActive') : t('admin.departments.statusValueInactive')}
                </Badge>
              </div>

              <p className="mt-3 min-h-[2.5rem] flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {dept.description || t('admin.departments.noDescription')}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(dept)}>
                    <Pencil className="h-3.5 w-3.5" /> {t('common.edit')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-200"
                    onClick={() => setDeleting(dept)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t('common.delete')}
                  </Button>
                </div>
                <span className="text-[10px] text-slate-300 dark:text-slate-600">#{dept._id.slice(-6)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('admin.departments.editTitle') : t('admin.departments.createTitle')}
        description={t('admin.departments.modalDescription')}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="department-form" loading={saving}>
              {editing ? t('admin.departments.actionSave') : t('admin.departments.createDepartment')}
            </Button>
          </>
        }
      >
        <form id="department-form" onSubmit={submit} className="space-y-4" noValidate>
          <Input
            label={t('admin.departments.fieldName')}
            required
            value={form.name}
            onChange={(event) => {
              setForm((current) => ({ ...current, name: event.target.value }));
              setErrors({});
            }}
            error={errors.name}
            placeholder={t('admin.departments.namePlaceholder')}
          />
          <Textarea
            label={t('admin.departments.fieldDescription')}
            rows={3}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder={t('admin.departments.descriptionPlaceholder')}
            maxLength={300}
          />
          {editing && (
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500 dark:border-slate-600 dark:bg-slate-800"
              />
              <span>
                <span className="block font-medium text-slate-800 dark:text-slate-100">
                  {t('admin.departments.isActiveLabel')}
                </span>
                {t('admin.departments.isActiveHelp')}
              </span>
            </label>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('admin.departments.confirmTitle')}
        message={deleting ? t('admin.departments.confirmMessage', { name: deleting.name }) : ''}
        confirmLabel={t('admin.departments.confirmLabel')}
        cancelLabel={t('common.cancel')}
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
