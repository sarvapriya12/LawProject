import RequestChatRoom from '@/components/chat/RequestChatRoom'

export default async function LawyerRequestChatPage({ params }) {
  const { id } = await params
  return <RequestChatRoom requestId={id} backHref="/dashboard/lawyer/requests" />
}
