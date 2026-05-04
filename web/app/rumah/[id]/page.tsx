import { getLokasiDetail } from '@/lib/db'
import { notFound } from 'next/navigation'
import DetailClient from './DetailClient'

interface Props {
  params: { id: string }
}

export default async function DetailPage({ params }: Props) {
  const detail = getLokasiDetail(params.id)
  if (!detail) notFound()

  return <DetailClient detail={detail} />
}

export function generateStaticParams() {
  return []
}
