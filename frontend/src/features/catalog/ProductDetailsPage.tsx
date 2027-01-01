import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState, LoadingState } from '../../shared/components/Feedback'
import { StatusBadge } from '../../shared/components/StatusBadge'
import { useRemoteData } from '../../shared/hooks/useRemoteData'
import { useAuth } from '../identity/useAuth'
import { productApi } from './productApi'
import { formatLkr } from './sellingPriceApi'

export function ProductDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const load = useCallback((signal: AbortSignal) => productApi.get(id!, signal), [id])
  const { data: product, loading, error, reload } = useRemoteData(load)

  if (loading) return <LoadingState label="Loading product…" />
  if (error) return <><Link className="back-link" to="/products">← Back to products</Link><ErrorState message={error} onRetry={reload} /></>
  if (!product) return null
  return <>
    <Link className="back-link" to="/products">← Back to products</Link>
    <div className="page-heading"><div><h1>{product.name}</h1><p className="muted">Product details</p></div>
      {user?.canWriteCatalog && <Link className="button primary" to={`/products/${product.id}/edit`}>Edit product</Link>}</div>
    <section className="form-card"><dl className="detail-grid">
      <div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>Category</dt><dd>{product.category}</dd></div>
      <div><dt>Selling price</dt><dd>{formatLkr(product.sellingPrice)} {user?.canWritePrices && <Link className="text-link" to={`/products/${product.id}/selling-price`}>Manage selling price</Link>}</dd></div>
      <div><dt>Unit of measure</dt><dd>{product.unitOfMeasure}</dd></div><div><dt>Status</dt><dd><StatusBadge active={product.active} label={product.active ? 'Active' : 'Inactive'} /></dd></div>
      <div className="span-two"><dt>Description</dt><dd className="preserve-lines">{product.description || 'No description provided.'}</dd></div>
      <div><dt>Created</dt><dd>{new Date(product.createdAt).toLocaleString('en-GB')}</dd></div><div><dt>Updated</dt><dd>{new Date(product.updatedAt).toLocaleString('en-GB')}</dd></div>
    </dl></section>
  </>
}
