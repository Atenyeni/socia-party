import { useState, useEffect } from 'react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './App.css'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import Socials, { INITIAL_SOCIALS_DATA } from './screens/Socials'
import Events from './screens/Events'
import Venues from './screens/Venues'
import EventDetails from './screens/EventDetails'
import Booking from './screens/Booking'
import Profile from './screens/Profile'
import MeetDetail from './screens/MeetDetail'
import HostMeet from './screens/HostMeet'
import MyMeets from './screens/MyMeets'
import HostEvent from './screens/HostEvent'
import MyEvents from './screens/MyEvents'
import Communities, { EO_DATA } from './screens/Communities'
import EODetail from './screens/EODetail'
import Login from './screens/Login'
import Signup from './screens/Signup'
import VerifyEmail from './screens/VerifyEmail'
import { useAuth } from './context/AuthContext'

const DEFAULT_PROFILE = {
  name: 'Ryu Pratama',
  username: 'ryu_pratama',
  bio: 'Padel lover Jakarta',
  avatarColor: '#3A6BE0',
  avatarInitial: 'R',
  photoUrl: null,
}

const INITIAL_EVENTS = [
  {
    id: 1,
    title: 'Neon Nights at Colosseum',
    date: 'FRI, MAR 7',
    isoDate: '2026-03-07',
    time: '22:00',
    location: 'Colosseum Jakarta',
    instagram: '@colosseum.jkt',
    imageUrl: 'https://images.unsplash.com/photo-1542282811-943ef1a67742?q=80&w=800&auto=format&fit=crop',
    layoutUrl: null,
    hostName: 'Colosseum Jakarta',
    price: '200K',
    tickets: [
      { name: 'Presale 1', price: '150000' },
      { name: 'Presale 2', price: '200000' },
      { name: 'Normal', price: '250000' },
    ],
    tables: [
      { name: 'Table VIP', price: '3500000' },
      { name: 'Table VVIP', price: '7500000' },
    ]
  },
  {
    id: 2,
    title: 'Halloween Pre-Party',
    date: 'SAT, MAR 8',
    isoDate: '2026-03-08',
    time: '21:00',
    location: 'Phoenix Bar PIK',
    instagram: '@phoenixbar.pik',
    imageUrl: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800&auto=format&fit=crop',
    layoutUrl: null,
    hostName: 'Phoenix Bar',
    price: '150K',
    tickets: [
      { name: 'Early Bird', price: '100000' },
      { name: 'Regular', price: '150000' },
    ],
    tables: [
      { name: 'Table A', price: '2000000' },
    ]
  },
  {
    id: 3,
    title: 'Sunday Rooftop Brunch',
    date: 'SUN, MAR 9',
    isoDate: '2026-03-09',
    time: '11:00',
    location: 'Skye Bar Jakarta',
    instagram: '@skye.jkt',
    imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=800&auto=format&fit=crop',
    layoutUrl: null,
    hostName: 'Skye Jakarta',
    price: '350K',
    tickets: [
      { name: 'Brunch Ticket', price: '350000' },
    ],
    tables: [
      { name: 'Table Terrace', price: '5000000' },
    ]
  },
  {
    id: 4,
    title: 'Electronic Music Festival',
    date: 'SAT, MAR 15',
    isoDate: '2026-03-15',
    time: '20:00',
    location: 'Dragonfly',
    instagram: '@dragonfly.jkt',
    imageUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=800&auto=format&fit=crop',
    layoutUrl: null,
    hostName: 'Dragonfly',
    price: '300K',
    tickets: [
      { name: 'General Admission', price: '300000' },
      { name: 'VIP Access', price: '600000' },
    ],
    tables: [
      { name: 'VIP Table', price: '8000000' },
    ]
  },
]

function ChatStub() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16, padding: 24, backgroundColor: 'var(--bg-base)' }}>
      <div style={{ fontSize: 48 }}>💬</div>
      <h2 style={{ color: 'var(--text-primary)', textAlign: 'center' }}>Chat</h2>
      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem' }}>Your messages with friends and event groups will appear here.</p>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('SocialsHome')
  const [selectedMeet, setSelectedMeet] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [meets, setMeets] = useState(INITIAL_SOCIALS_DATA)
  const [events, setEvents] = useState(INITIAL_EVENTS)
  const [meetChats, setMeetChats] = useState({}) // { [meetId]: Message[] }
  const [meetJoinStatuses, setMeetJoinStatuses] = useState({}) // { [meetId]: null | 'requested' | 'joined' }
  const [meetParticipants, setMeetParticipants] = useState({}) // { [meetId]: Participant[] }
  const [meetRequests, setMeetRequests] = useState({}) // { [meetId]: Request[] }
  const [selectedEO, setSelectedEO] = useState(null)
  const [eoJoinStatuses, setEoJoinStatuses] = useState({}) // { [eoId]: null | 'requested' | 'member' }
  const [eoRequests, setEoRequests] = useState({})          // { [eoId]: profile[] }
  const [communities, setCommunities] = useState(EO_DATA)
  const [myEventBookings, setMyEventBookings] = useState([]) // Array of booked event IDs
  const [eventBookings, setEventBookings] = useState({
    1: [
      { id: 'b1', userName: 'Alex W', itemName: 'Presale 1', prName: 'Chika' },
      { id: 'b2', userName: 'Sarah L', itemName: 'Table VIP', prName: 'Budi (PR)' }
    ]
  }) // { [eventId]: [{ userName, itemName, prName }] }

  const { currentUser, loading } = useAuth();

  // Check URL on load to intercept email verification links
  useEffect(() => {
    if (window.location.pathname.startsWith('/verify-email/')) {
      setActiveTab('VerifyEmail');
    }
  }, []);

  const renderScreen = () => {
    if (loading) return <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-primary)' }}>Loading application...</div>;

    switch (activeTab) {
      case 'Login':
        return <Login setActiveTab={setActiveTab} />
      case 'Signup':
        return <Signup setActiveTab={setActiveTab} />
      case 'VerifyEmail':
        return <VerifyEmail setActiveTab={setActiveTab} />
      case 'SocialsHome':
        return <Socials setActiveTab={setActiveTab} setSelectedMeet={setSelectedMeet} meets={meets} profile={profile} meetParticipants={meetParticipants} />
      case 'Socials':
        return <Socials setActiveTab={setActiveTab} setSelectedMeet={setSelectedMeet} meets={meets} profile={profile} meetParticipants={meetParticipants} />
      case 'Venues':
        return <Venues />
      case 'Events':
        return <Events setActiveTab={setActiveTab} setSelectedEvent={setSelectedEvent} events={events} />
      case 'EventDetails':
        return <EventDetails setActiveTab={setActiveTab} event={selectedEvent} profile={profile} eventBookings={eventBookings} />
      case 'Booking':
        return <Booking setActiveTab={setActiveTab} event={selectedEvent} setMyEventBookings={setMyEventBookings} setEventBookings={setEventBookings} profile={profile} />
      case 'Profile':
        return <Profile setActiveTab={setActiveTab} profile={profile} setProfile={setProfile} meets={meets} />
      case 'MyMeets':
        return <MyMeets setActiveTab={setActiveTab} setSelectedMeet={setSelectedMeet} meets={meets} profile={profile} />
      case 'MyEvents':
        return <MyEvents setActiveTab={setActiveTab} setSelectedEvent={setSelectedEvent} events={events} profile={profile} myEventBookings={myEventBookings} />
      case 'Host':
        return <HostMeet setActiveTab={setActiveTab} setMeets={setMeets} profile={profile} communities={communities} />
      case 'HostEvent':
        return <HostEvent setActiveTab={setActiveTab} setEvents={setEvents} profile={profile} communities={communities} />
      case 'Communities':
        return <Communities setActiveTab={setActiveTab} setSelectedEO={setSelectedEO} eoJoinStatuses={eoJoinStatuses} communities={communities} setCommunities={setCommunities} />
      case 'EODetail':
        return <EODetail
          eo={selectedEO} setActiveTab={setActiveTab}
          meets={meets} events={events}
          setSelectedMeet={setSelectedMeet} setSelectedEvent={setSelectedEvent}
          eoJoinStatuses={eoJoinStatuses} setEoJoinStatuses={setEoJoinStatuses}
          eoRequests={eoRequests} setEoRequests={setEoRequests}
          profile={profile}
          setSelectedEO={setSelectedEO}
          setCommunities={setCommunities}
        />
      case 'Chat':
        return <div />
      case 'MeetDetail':
        return <MeetDetail
          meet={selectedMeet}
          setActiveTab={setActiveTab}
          profile={profile}
          meetChats={meetChats} setMeetChats={setMeetChats}
          meetJoinStatuses={meetJoinStatuses} setMeetJoinStatuses={setMeetJoinStatuses}
          meetParticipants={meetParticipants} setMeetParticipants={setMeetParticipants}
          meetRequests={meetRequests} setMeetRequests={setMeetRequests}
        />
      default:
        return <Socials setActiveTab={setActiveTab} setSelectedMeet={setSelectedMeet} meets={meets} />
    }
  }

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy-client-id'}>
      <div id="app-container">
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main style={{ flex: 1, overflowY: 'auto', backgroundColor: 'var(--bg-base)' }}>
          {renderScreen()}
        </main>
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </GoogleOAuthProvider>
  )
}

export default App
