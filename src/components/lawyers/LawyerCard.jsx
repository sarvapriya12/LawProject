import { useEffect, useState } from 'react'
import Link from 'next/link'
import StarRating from '@/components/ui/StarRating'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'

export default function LawyerCard({ lawyer }) {
  const { profiles: profile, experience, location, minimum_fee, rating, total_reviews, id, description } = lawyer
  const [resolvedPhotoUrl, setResolvedPhotoUrl] = useState(null)

  useEffect(() => {
    let isMounted = true

    const resolvePhoto = async () => {
      const photoPath = profile?.photo_url

      if (!photoPath) {
        if (isMounted) setResolvedPhotoUrl(null)
        return
      }

      if (photoPath.startsWith('http')) {
        if (isMounted) setResolvedPhotoUrl(photoPath)
        return
      }

      try {
        const signedUrl = await getSignedUrl(photoPath)
        if (isMounted) setResolvedPhotoUrl(signedUrl)
      } catch {
        if (isMounted) setResolvedPhotoUrl(null)
      }
    }

    resolvePhoto()

    return () => {
      isMounted = false
    }
  }, [profile?.photo_url])

  return (
    <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Left image panel */}
      <div className="w-full md:w-1/4 bg-gradient-to-br from-[#221a7f]/10 to-indigo-100 min-h-[180px] flex items-center justify-center relative flex-shrink-0">
        {resolvedPhotoUrl ? (
          <img src={resolvedPhotoUrl} alt={profile.full_name} className="w-full h-full object-cover absolute inset-0" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#221a7f]">
            <span className="material-symbols-outlined text-5xl opacity-40">account_circle</span>
            <span className="text-xs font-semibold opacity-70">No profile pgoto</span>
          </div>
        )}
        <div className="absolute bottom-3 left-3">
          <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Verified</span>
        </div>
      </div>

      {/* Right content */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
            <div>
              <h3 className="text-slate-900 text-xl font-bold group-hover:text-[#221a7f] transition-colors">{profile?.full_name}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-sm">location_on</span>
                {location}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StarRating rating={rating} size="sm" />
              <span className="text-xs text-slate-400">{rating?.toFixed(1)} ({total_reviews} reviews)</span>
            </div>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-2">
            {description || `${experience} years of legal experience. Available for consultation.`}
          </p>

          <div className="flex gap-2 flex-wrap">
            <span className="px-2 py-0.5 bg-[#221a7f]/10 text-[#221a7f] text-[10px] font-bold uppercase tracking-wider rounded">
              {experience} yrs exp
            </span>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded">
              From ₹{minimum_fee?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-400 text-sm">star</span>
            <span className="text-xs font-semibold text-slate-500">{total_reviews} client reviews</span>
          </div>
          <Link
            href={`/lawyers/${id}`}
            className="flex items-center gap-2 px-5 py-2 bg-[#221a7f] text-white rounded-lg text-sm font-bold hover:bg-[#221a7f]/90 transition-all"
          >
            View Profile
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
