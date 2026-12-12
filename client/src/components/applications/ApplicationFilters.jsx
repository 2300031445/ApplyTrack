import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Field, SelectField } from '../common/Fields.jsx';
import { employmentTypes, sources, statuses } from '../../utils/data.js';

export function SearchBar({ value, onChange }) {
  return <Field label="Search" value={value} placeholder="Company / role" onChange={onChange}>
    {control => <div className="search-control"><Search size={17} /><input {...control} type="search" /></div>}
  </Field>;
}

export function FilterDropdown(props) {
  return <SelectField {...props} />;
}

const sortOptions = [
  { value: 'applicationDate:desc', label: 'Newest first' },
  { value: 'applicationDate:asc', label: 'Oldest first' },
  { value: 'company:asc', label: 'Company A–Z' }, { value: 'company:desc', label: 'Company Z–A' }
];

export function ApplicationFilters({ filters, set, reset, active }) {
  return <div className="filters panel">
    <SearchBar value={filters.search} onChange={event => set('search', event.target.value)} />
    <FilterDropdown label="Status" placeholder="All statuses" options={statuses} value={filters.status} onChange={event => set('status', event.target.value)} />
    <FilterDropdown label="Employment type" placeholder="All types" options={employmentTypes} value={filters.employmentType} onChange={event => set('employmentType', event.target.value)} />
    <FilterDropdown label="Source" placeholder="All sources" options={sources} value={filters.source} onChange={event => set('source', event.target.value)} />
    <Field label="Sort by" value={filters.sort} onChange={event => set('sort', event.target.value)}>
      {control => <select {...control}>{sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>}
    </Field>
    <button className="button secondary" onClick={reset} disabled={!active}>Clear filters</button>
  </div>;
}

export function Pagination({ page, totalPages, total, limit, onChange }) {
  if (!totalPages) return null;
  return <div className="pagination">
    <span className="muted" aria-live="polite">{(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
    <div className="row"><button className="icon-button" disabled={page <= 1} aria-label="Previous page" onClick={() => onChange(page - 1)}><ChevronLeft size={19} /></button>
      <span>Page {page} of {totalPages}</span><button className="icon-button" disabled={page >= totalPages} aria-label="Next page" onClick={() => onChange(page + 1)}><ChevronRight size={19} /></button>
    </div>
  </div>;
}
