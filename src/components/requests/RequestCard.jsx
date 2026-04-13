import Badge from '@/components/ui/Badge'
import RequestActions from './RequestActions'
import { REQUEST_STATUS, ROLES } from '@/lib/constants'

const statusVariant = {
  [REQUEST_STATUS.PENDING]: 'amber',
  [REQUEST_STATUS.ACCEPTED]: 'blue',
  [REQUEST_STATUS.REJECTED]: 'red',
  [REQUEST_STATUS.COMPLETED]: 'green',
}

export default function RequestCard({ request, role, onStatusChange }) {
  const { subject, description, status, created_at, profiles } = request

  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-stone-800">{subject}</h3>
          {profiles?.full_name && (
            <p className="text-xs text-stone-400 mt-0.5">From: {profiles.full_name}</p>
          )}
        </div>
        <Badge label={status} variant={statusVariant[status] || 'gray'} />
      </div>

      <p className="text-sm text-stone-600 line-clamp-3">{description}</p>

      <p className="text-xs text-stone-400">
        {new Date(created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
      </p>

      {role === ROLES.LAWYER && status === REQUEST_STATUS.PENDING && (
        <RequestActions requestId={request.id} onStatusChange={onStatusChange} />
      )}

      {role === ROLES.LAWYER && status === REQUEST_STATUS.ACCEPTED && (
        <button
          onClick={() => onStatusChange(request.id, REQUEST_STATUS.COMPLETED)}
          className="btn-primary text-sm py-2"
        >
          Mark as Completed
        </button>
      )}
    </div>
  )
}
