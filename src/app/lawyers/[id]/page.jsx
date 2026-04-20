'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import StarRating from '@/components/ui/StarRating'
import RequestForm from '@/components/requests/RequestForm'
import ReviewForm from '@/components/reviews/ReviewForm'
import { createClient } from '@/lib/supabase/client'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'
import { useAuth } from '@/context/AuthContext'
import { ROLES, REQUEST_STATUS } from '@/lib/constants'

export default function LawyerProfilePage() {
  const { id } = useParams()
  const { user, profile: myProfile } = useAuth()
  const router = useRouter()

  const [lawyer, setLawyer] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [canReview, setCanReview] = useState(false)
  const [activeTab, setActiveTab] = useState('about')

  useEffect(() => { fetchLawyer() }, [id])
  useEffect(() => { if (user && myProfile?.role === ROLES.USER) checkCanReview() }, [user, lawyer])

  async function resolvePhotoUrl(photoPath) {
    if (!photoPath) return null
    if (photoPath.startsWith('http')) return photoPath

    try {
      return await getSignedUrl(photoPath)
    } catch {
      return null
    }
  }

  async function fetchLawyer() {
    const supabase = createClient()
    const { data } = await supabase
      .from('lawyer_details')
      .select(`*, profiles(id, full_name, gender, photo_url, created_at)`)
      .eq('id', id)
      .single()

    let normalizedLawyer = data
    if (data?.profiles?.photo_url) {
      const resolvedLawyerPhotoUrl = await resolvePhotoUrl(data.profiles.photo_url)
      normalizedLawyer = {
        ...data,
        profiles: {
          ...data.profiles,
          photo_url: resolvedLawyerPhotoUrl
        }
      }
    }

    setLawyer(normalizedLawyer)

    const { data: revData } = await supabase
      .from('reviews')
      .select(`*, profiles!reviews_user_id_fkey(full_name, photo_url)`)
      .eq('lawyer_id', id)
      .order('created_at', { ascending: false })

    const normalizedReviews = await Promise.all((revData || []).map(async (review) => {
      const reviewPhotoPath = review.profiles?.photo_url
      if (!reviewPhotoPath) return review

      const resolvedReviewPhotoUrl = await resolvePhotoUrl(reviewPhotoPath)
      return {
        ...review,
        profiles: {
          ...review.profiles,
          photo_url: resolvedReviewPhotoUrl
        }
      }
    }))

    setReviews(normalizedReviews)
    setLoading(false)
  }

  async function checkCanReview() {
    const supabase = createClient()
    const { data } = await supabase
      .from('requests')
      .select('id')
      .eq('user_id', user.id)
      .eq('lawyer_id', id)
      .eq('status', REQUEST_STATUS.COMPLETED)
    setCanReview(data && data.length > 0)
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />
      <div className="max-w-[1024px] mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-48 bg-white rounded-xl" />
          <div className="h-32 bg-white rounded-xl" />
          <div className="h-64 bg-white rounded-xl" />
        </div>
      </div>
    </div>
  )

  if (!lawyer) return (
    <div className="min-h-screen bg-[#f6f6f8] flex items-center justify-center" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />
      <div className="text-center">
        <p className="text-5xl mb-4">⚖️</p>
        <p className="text-xl font-bold text-slate-700">Lawyer not found.</p>
        <Link href="/lawyers" className="text-[#221a7f] hover:underline text-sm mt-2 inline-block">← Back to lawyers</Link>
      </div>
    </div>
  )

  const { profiles: p, experience, location, minimum_fee, rating, total_reviews, description, verified } = lawyer

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />

      <main className="max-w-[1024px] mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/lawyers" className="hover:text-[#221a7f] transition-colors">Find Lawyers</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="font-medium text-slate-700">{p?.full_name}</span>
        </div>

        {/* Hero Profile Card */}
        <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Photo */}
          <div className="w-full md:w-1/3 min-h-[240px] bg-gradient-to-br from-[#221a7f]/10 to-indigo-100 flex items-center justify-center relative flex-shrink-0">
            {p?.photo_url ? (
              <img src={p.photo_url} alt={p.full_name} className="w-full h-full object-cover absolute inset-0" />
            ) : (
              <span className="material-symbols-outlined text-[#221a7f] opacity-30" style={{ fontSize: '80px' }}>account_circle</span>
            )}
            {verified && (
              <div className="absolute bottom-4 left-4">
                <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  Verified
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">{p?.full_name}</h1>
                  <p className="text-slate-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    {location}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StarRating rating={rating} size="md" />
                  <span className="text-sm text-slate-500">{rating?.toFixed(1)} · {total_reviews} reviews</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-[#221a7f]/10 text-[#221a7f] text-xs font-bold uppercase tracking-wider rounded-full">
                  {experience} yrs experience
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-full">
                  From ₹{minimum_fee?.toLocaleString('en-IN')}
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-full capitalize">
                  {p?.gender}
                </span>
              </div>

              {description && (
                <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
              )}
            </div>

            {/* CTA */}
            <div className="flex items-center gap-3 pt-6 border-t border-slate-100 mt-6 flex-wrap">
              {user && myProfile?.role === ROLES.USER ? (
                <button
                  onClick={() => setShowRequestModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  Send Legal Request
                </button>
              ) : !user ? (
                <Link href="/login" className="flex items-center gap-2 px-6 py-3 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20">
                  Log in to Send Request
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              ) : null}

              {canReview && (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="flex items-center gap-2 px-6 py-3 border-2 border-[#221a7f] text-[#221a7f] font-bold rounded-lg hover:bg-[#221a7f] hover:text-white transition-all"
                >
                  <span className="material-symbols-outlined text-sm">star</span>
                  Leave a Review
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex gap-8 overflow-x-auto">
            {[
              { key: 'about', label: 'About' },
              { key: 'reviews', label: `Reviews (${total_reviews})` },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`flex flex-col items-center border-b-2 pb-3 pt-2 transition-colors whitespace-nowrap ${activeTab === key ? 'border-[#221a7f] text-[#221a7f]' : 'border-transparent text-slate-500 hover:text-[#221a7f]'}`}>
                <span className="text-sm font-bold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: 'gavel', label: 'Experience', value: `${experience} years` },
              { icon: 'payments', label: 'Starting Fee', value: `₹${minimum_fee?.toLocaleString('en-IN')}` },
              { icon: 'location_on', label: 'Location', value: location },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center text-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-[#221a7f]/10 flex items-center justify-center text-[#221a7f] mb-3">
                  <span className="material-symbols-outlined">{icon}</span>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
                <p className="text-lg font-black text-slate-900">{value}</p>
              </div>
            ))}

            {description && (
              <div className="md:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">person</span>
                  About this Lawyer
                </h3>
                <p className="text-slate-600 leading-relaxed">{description}</p>
              </div>
            )}

            <div className="md:col-span-3 flex items-start gap-3 p-4 bg-[#221a7f]/5 rounded-lg border border-[#221a7f]/20">
              <span className="material-symbols-outlined text-[#221a7f] text-xl mt-0.5">info</span>
              <p className="text-slate-700 text-xs leading-relaxed">
                This lawyer has been manually verified by our admin team. All credentials and certificates are on file with UniLaw.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="flex flex-col gap-4">
            {reviews.length === 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <span className="material-symbols-outlined text-5xl text-slate-300 block mb-4">star</span>
                <p className="font-bold text-slate-700">No reviews yet</p>
                <p className="text-slate-500 text-sm mt-1">Be the first to leave a review after your case is completed.</p>
              </div>
            )}
            {reviews.map((review) => (
              <div key={review.id} className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="w-full md:w-16 bg-[#221a7f]/5 flex items-center justify-center py-6 flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-[#221a7f]/20 flex items-center justify-center">
                    {review.profiles?.photo_url
                      ? <img src={review.profiles.photo_url} alt="" className="w-full h-full rounded-full object-cover" />
                      : <span className="material-symbols-outlined text-[#221a7f] text-xl">person</span>
                    }
                  </div>
                </div>
                <div className="flex-1 p-6">
                  <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{review.profiles?.full_name || 'Anonymous'}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  {review.comment && <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-8 relative">
            <button onClick={() => setShowRequestModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[#221a7f]/10 flex items-center justify-center text-[#221a7f]">
                <span className="material-symbols-outlined">send</span>
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Send a Request</h2>
                <p className="text-slate-500 text-sm">To {p?.full_name}</p>
              </div>
            </div>
            <RequestForm lawyerId={id} onSuccess={() => { setShowRequestModal(false); router.push('/dashboard/user/requests') }} />
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-8 relative">
            <button onClick={() => setShowReviewModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                <span className="material-symbols-outlined">star</span>
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Leave a Review</h2>
                <p className="text-slate-500 text-sm">For {p?.full_name}</p>
              </div>
            </div>
            <ReviewForm lawyerId={id} onSuccess={() => { setShowReviewModal(false); fetchLawyer() }} />
          </div>
        </div>
      )}
    </div>
  )
}
