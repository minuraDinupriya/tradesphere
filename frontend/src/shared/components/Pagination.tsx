import type { ReactNode } from 'react'
import type { PageResult } from '../api/http'

interface PageSizeControl {
  id: string
  label: string
  value: number
  options: readonly number[]
  onChange: (size: number) => void
}

export function Pagination({ page, onPage, summary, pageSize }: {
  page: PageResult<unknown>
  onPage: (value: number) => void
  summary?: ReactNode
  pageSize?: PageSizeControl
}) {
  return <div className="pagination"><span>{summary ?? <>{page.totalElements} results · Page {page.page + 1} of {Math.max(1, page.totalPages)}</>}</span>
    <div className="pagination-controls">
      {pageSize && <><label htmlFor={pageSize.id}>{pageSize.label}</label><select id={pageSize.id} value={pageSize.value} onChange={event => pageSize.onChange(Number(event.target.value))}>
        {pageSize.options.map(option => <option key={option} value={option}>{option}</option>)}
      </select></>}
      <button className="button secondary" disabled={page.page === 0} onClick={() => onPage(page.page - 1)}>Previous</button>
      <button className="button secondary" disabled={page.page + 1 >= page.totalPages} onClick={() => onPage(page.page + 1)}>Next</button>
    </div>
  </div>
}
