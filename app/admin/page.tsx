import { redirect } from 'next/navigation'
import { AdminHeader } from '@/components/admin/admin-header'
import { AdminTabs } from '@/components/admin/admin-tabs'
import { getAdminUser } from '@/lib/admin'
import { getAdminEvents, getAdminPlants, getSiteSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const admin = await getAdminUser()
  if (!admin) redirect('/')

  const [plants, events, siteSettings] = await Promise.all([
    getAdminPlants(),
    getAdminEvents(),
    getSiteSettings(),
  ])

  return (
    <>
      <AdminHeader name={admin.name} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-3 pt-8 sm:px-6">
        <AdminTabs plants={plants} events={events} siteSettings={siteSettings} />
      </main>
    </>
  )
}
