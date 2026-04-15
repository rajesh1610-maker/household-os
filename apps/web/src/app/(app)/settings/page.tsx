'use client'

import React, { useState } from 'react'
import {
  Home, Users, Bell, User, Eye, EyeOff, Save, Mail, Plus,
  Trash2, Crown, Shield, UserMinus
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const TABS = ['Household', 'Members', 'Notifications', 'Account'] as const
type Tab = typeof TABS[number]

const MOCK_MEMBERS = [
  { id: 1, name: 'Ciarán Murphy', email: 'admin@household.demo', role: 'owner', avatar: 'CM', joined: '2024-01-01' },
  { id: 2, name: 'Aoife Murphy', email: 'priya@household.demo', role: 'admin', avatar: 'AM', joined: '2024-01-05' },
  { id: 3, name: 'Fionn Murphy', email: 'arjun@household.demo', role: 'member', avatar: 'FM', joined: '2024-02-15' },
]

const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
]

const ROLE_ICONS: Record<string, React.ReactNode> = {
  owner: <Crown className="h-3.5 w-3.5 text-amber-500" />,
  admin: <Shield className="h-3.5 w-3.5 text-blue-500" />,
  member: <User className="h-3.5 w-3.5 text-stone-400" />,
  guest: <User className="h-3.5 w-3.5 text-stone-300" />,
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('Household')
  const [showPassword, setShowPassword] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')

  // Household form
  const [household, setHousehold] = useState({
    name: 'The Murphy Household',
    address: '142 Maple Street',
    city: 'Lexington',
    state: 'MA',
    zip: '02420',
    timezone: 'America/New_York',
  })

  // Account form
  const [account, setAccount] = useState({
    first_name: 'Ciarán',
    last_name: 'Murphy',
    email: 'admin@household.demo',
    current_password: '',
    new_password: '',
  })

  // Notification toggles
  const [notifPrefs, setNotifPrefs] = useState({
    maintenance_email: true,
    maintenance_push: true,
    warranty_email: true,
    warranty_push: false,
    task_email: false,
    task_push: true,
    subscription_email: true,
    subscription_push: false,
    member_email: true,
    member_push: true,
  })

  const handleSaveHousehold = () => toast.success('Household settings saved')
  const handleSaveAccount = () => toast.success('Account updated')
  const handleInvite = () => {
    if (!inviteEmail) return
    toast.success(`Invitation sent to ${inviteEmail}`)
    setInviteEmail('')
  }

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors',
        checked ? 'bg-forest-600' : 'bg-stone-200'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </button>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-content">
      <h2 className="text-xl font-bold text-stone-900">Settings</h2>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-stone-200">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === tab
                ? 'border-forest-600 text-forest-600'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Household */}
      {activeTab === 'Household' && (
        <Card className="animate-fade-in">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-forest-50">
              <Home className="h-5 w-5 text-forest-600" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900">Household Profile</h3>
              <p className="text-xs text-stone-400">Basic information about your household</p>
            </div>
          </div>
          <div className="space-y-4">
            <Input label="Household Name" value={household.name} onChange={(e) => setHousehold({ ...household, name: e.target.value })} />
            <Input label="Street Address" value={household.address} onChange={(e) => setHousehold({ ...household, address: e.target.value })} />
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <Input label="City" value={household.city} onChange={(e) => setHousehold({ ...household, city: e.target.value })} />
              </div>
              <div>
                <Input label="State" value={household.state} onChange={(e) => setHousehold({ ...household, state: e.target.value })} placeholder="MA" />
              </div>
              <div>
                <Input label="ZIP Code" value={household.zip} onChange={(e) => setHousehold({ ...household, zip: e.target.value })} />
              </div>
            </div>
            <Select label="Timezone" value={household.timezone} onChange={(e) => setHousehold({ ...household, timezone: e.target.value })} options={TIMEZONE_OPTIONS} />
          </div>
          <div className="mt-5 flex justify-end">
            <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={handleSaveHousehold}>
              Save Changes
            </Button>
          </div>
        </Card>
      )}

      {/* Members */}
      {activeTab === 'Members' && (
        <div className="space-y-4 animate-fade-in">
          {/* Current members */}
          <Card>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-blue-50">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">Members ({MOCK_MEMBERS.length})</h3>
                <p className="text-xs text-stone-400">People with access to this household</p>
              </div>
            </div>
            <div className="space-y-3">
              {MOCK_MEMBERS.map((member) => (
                <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-stone-50/50 border border-stone-100">
                  <div className="flex items-center justify-center w-9 h-9 rounded-full bg-forest-600 text-white text-sm font-semibold shrink-0">
                    {member.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-stone-800">{member.name}</p>
                    <p className="text-xs text-stone-400">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg px-2.5 py-1">
                      {ROLE_ICONS[member.role]}
                      <span className="text-xs font-medium text-stone-600 capitalize">{member.role}</span>
                    </div>
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => toast.error('Remove member coming soon')}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-red-400 hover:bg-red-50 transition-colors"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Invite */}
          <Card>
            <h3 className="font-semibold text-stone-900 mb-1">Invite a Member</h3>
            <p className="text-xs text-stone-400 mb-4">They&apos;ll receive an email invitation to join your household.</p>
            <div className="flex gap-3">
              <Input
                className="flex-1"
                placeholder="email@example.com"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <Button variant="primary" leftIcon={<Mail className="h-4 w-4" />} onClick={handleInvite}>
                Invite
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Notifications */}
      {activeTab === 'Notifications' && (
        <Card className="animate-fade-in">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-amber-50">
              <Bell className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900">Notification Preferences</h3>
              <p className="text-xs text-stone-400">Choose how you want to be notified</p>
            </div>
          </div>

          <div className="space-y-6">
            {[
              {
                key: 'maintenance',
                label: 'Maintenance Reminders',
                description: 'Get notified when maintenance tasks are due or overdue',
              },
              {
                key: 'warranty',
                label: 'Warranty Alerts',
                description: 'Notifications when warranties are expiring soon',
              },
              {
                key: 'task',
                label: 'Task Updates',
                description: 'Alerts for assigned tasks and due dates',
              },
              {
                key: 'subscription',
                label: 'Subscription Renewals',
                description: 'Reminders before subscriptions renew',
              },
              {
                key: 'member',
                label: 'Member Activity',
                description: 'Notifications when household members take actions',
              },
            ].map((pref) => (
              <div key={pref.key} className="flex items-start justify-between gap-4 py-3 border-b border-stone-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-stone-800">{pref.label}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{pref.description}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-stone-400">Email</span>
                    <Toggle
                      checked={notifPrefs[`${pref.key}_email` as keyof typeof notifPrefs]}
                      onChange={(v) => setNotifPrefs({ ...notifPrefs, [`${pref.key}_email`]: v })}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-stone-400">Push</span>
                    <Toggle
                      checked={notifPrefs[`${pref.key}_push` as keyof typeof notifPrefs]}
                      onChange={(v) => setNotifPrefs({ ...notifPrefs, [`${pref.key}_push`]: v })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-end">
            <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={() => toast.success('Notification preferences saved')}>
              Save Preferences
            </Button>
          </div>
        </Card>
      )}

      {/* Account */}
      {activeTab === 'Account' && (
        <div className="space-y-4 animate-fade-in">
          <Card>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-purple-50">
                <User className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">Profile</h3>
                <p className="text-xs text-stone-400">Your personal account information</p>
              </div>
            </div>
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-5 p-4 bg-stone-50 rounded-xl border border-stone-100">
              <div className="flex items-center justify-center w-14 h-14 rounded-full bg-forest-600 text-white text-xl font-bold">
                RI
              </div>
              <div>
                <p className="font-medium text-stone-800">Ciarán Murphy</p>
                <p className="text-xs text-stone-400">Household Owner</p>
              </div>
              <Button variant="secondary" size="sm" className="ml-auto">Change Photo</Button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="First Name" value={account.first_name} onChange={(e) => setAccount({ ...account, first_name: e.target.value })} />
                <Input label="Last Name" value={account.last_name} onChange={(e) => setAccount({ ...account, last_name: e.target.value })} />
              </div>
              <Input label="Email" type="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} />
            </div>
            <div className="mt-5 flex justify-end">
              <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={handleSaveAccount}>
                Save Profile
              </Button>
            </div>
          </Card>

          <Card>
            <h3 className="font-semibold text-stone-900 mb-1">Change Password</h3>
            <p className="text-xs text-stone-400 mb-4">Use a strong password you don&apos;t use elsewhere</p>
            <div className="space-y-4">
              <div className="relative">
                <Input
                  label="Current Password"
                  type={showPassword ? 'text' : 'password'}
                  value={account.current_password}
                  onChange={(e) => setAccount({ ...account, current_password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
              <div className="relative">
                <Input
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  value={account.new_password}
                  onChange={(e) => setAccount({ ...account, new_password: e.target.value })}
                  placeholder="Min 8 characters"
                  rightIcon={
                    <button type="button" onClick={() => setShowPassword((v) => !v)}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button variant="primary" onClick={() => toast.success('Password updated')}>
                Update Password
              </Button>
            </div>
          </Card>

          {/* Danger zone */}
          <Card className="border-red-100">
            <h3 className="font-semibold text-red-600 mb-1">Danger Zone</h3>
            <p className="text-xs text-stone-400 mb-4">These actions are irreversible. Please be certain.</p>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
              <div>
                <p className="text-sm font-medium text-stone-800">Delete Account</p>
                <p className="text-xs text-stone-400">Permanently delete your account and all household data</p>
              </div>
              <Button variant="danger" size="sm" onClick={() => toast.error('Contact support to delete your account')}>
                Delete Account
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
