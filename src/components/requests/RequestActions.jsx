import { REQUEST_STATUS } from '@/lib/constants'

export default function RequestActions({ requestId, onStatusChange }) {
  return (
    <div className="flex gap-2">
      <button
        onClick={() => onStatusChange(requestId, REQUEST_STATUS.ACCEPTED)}
        className="flex-1 bg-green-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-green-700 transition-colors"
      >
        Accept
      </button>
      <button
        onClick={() => onStatusChange(requestId, REQUEST_STATUS.REJECTED)}
        className="flex-1 bg-red-100 text-red-700 text-sm font-medium py-2 rounded-lg hover:bg-red-200 transition-colors"
      >
        Reject
      </button>
    </div>
  )
}
