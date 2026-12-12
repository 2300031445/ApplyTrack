import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageHeading from '../components/common/PageHeading.jsx';
import { EmptyState, RequestState } from '../components/common/Feedback.jsx';
import { ConfirmationModal } from '../components/common/ConfirmationModal.jsx';
import { useToast } from '../components/common/ToastNotification.jsx';
import ApplicationTable from '../components/applications/ApplicationTable.jsx';
import { ApplicationFilters, Pagination } from '../components/applications/ApplicationFilters.jsx';
import { applicationService } from '../services/applicationService.js';
import { errorMessage } from '../services/api.js';
import { useRequest } from '../hooks/useRequest.js';

const defaults = { search: '', status: '', employmentType: '', source: '', sort: 'applicationDate:desc' };

export default function Applications() {
  const notify = useToast();
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const { status, employmentType, source, sort } = filters;

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(filters.search.trim()); setPage(1); }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const load = useCallback(signal => {
    const [sortBy, order] = sort.split(':');
    return applicationService.list({
      search: search || undefined, status: status || undefined, employmentType: employmentType || undefined,
      source: source || undefined, sortBy, order, page
    }, signal);
  }, [search, status, employmentType, source, sort, page]);
  const request = useRequest(load);
  const hasFilter = !!(filters.search || status || employmentType || source);
  const add = <Link className="button primary" to="/applications/new"><Plus size={18} />Add application</Link>;

  useEffect(() => {
    if (request.data && page > Math.max(1, request.data.totalPages)) {
      setPage(Math.max(1, request.data.totalPages));
    }
  }, [request.data, page]);

  async function remove() {
    setBusy(true);
    try {
      await applicationService.remove(selected._id);
      notify('Application deleted');
      setSelected(null);
      request.reload();
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally { setBusy(false); }
  }

  return <>
    <PageHeading title="My Applications" description="Track and manage your job applications." actions={add} />
    <ApplicationFilters filters={filters} set={(key, value) => {
      setPage(1); setFilters(previous => ({ ...previous, [key]: value }));
    }} reset={() => { setFilters(defaults); setSearch(''); setPage(1); }} active={hasFilter || sort !== defaults.sort} />
    <section className="panel results-panel" aria-label="Application results">
      <RequestState request={request}>{data => data.items.length ? <>
        <ApplicationTable items={data.items} onDelete={setSelected} />
        <Pagination {...data} onChange={setPage} />
      </> : <EmptyState title={hasFilter ? 'No matching applications' : 'No applications yet'}
        description={hasFilter ? 'Change your filters to see more results.' : 'Add your first application to start tracking your search.'}
        action={!hasFilter && add} />}</RequestState>
    </section>
    {selected && <ConfirmationModal title="Delete application?" onClose={() => setSelected(null)} onConfirm={remove} busy={busy}>
      The application for {selected.role} at {selected.company} and its interviews will be deleted.
    </ConfirmationModal>}
  </>;
}
