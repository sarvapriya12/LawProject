import RequestChatRoom from '@/components/chat/RequestChatRoom'

export default async function UserRequestChatPage({ params }) {
  const { id } = await params
  return <RequestChatRoom requestId={id} backHref="/dashboard/user/requests" />
}
