import { useState, useEffect } from 'react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './App.css'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import Socials from './screens/Socials'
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
import Communities from './screens/Communities'
import EODetail from './screens/EODetail'
import Login from './screens/Login'
import Signup from './screens/Signup'
import VerifyEmail from './screens/VerifyEmail'
import EOMembership from './screens/EOMembership'
import { useAuth } from './context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const DEFAULT_PROFILE = {
  name: 'Guest',
  username: '',
  bio: '',
  avatarColor: '#3A6BE0',
  photoUrl: null,
}

function App() {
  const { currentUser, loading } = useAuth();
  const profile = currentUser || DEFAULT_PROFILE;

  const [activeTab, setActiveTab] = useState('SocialsHome')
  const [selectedMeet, setSelectedMeet] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [meets, setMeets] = useState([])
  const [events, setEvents] = useState([])
  const [meetChats, setMeetChats] = useState({})
  const [meetJoinStatuses, setMeetJoinStatuses] = useState({})
  const [meetParticipants, setMeetParticipants] = useState({})
  const [meetRequests, setMeetRequests] = useState({})
  const [selectedEO, setSelectedEO] = useState(null)
  const [eoJoinStatuses, setEoJoinStatuses] = useState({})
  const [eoRequests, setEoRequests] = useState({})
  const [communities, setCommunities] = useState([])
  const [myEventBookings, setMyEventBookings] = useState([])
  const [eventBookings, setEventBookings] = useState({})

  // Fetch events from backend API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_URL}/events`);
        if (res.ok) setEvents(await res.json());
      } catch (e) { console.error("Failed to fetch events:", e); }
    };
    fetchEvents();
  }, []);

  // Fetch meets (Socials) from backend API
  useEffect(() => {
    const fetchMeets = async () => {
      try {
        const res = await fetch(`${API_URL}/meets`);
        if (res.ok) setMeets(await res.json());
      } catch (e) { console.error("Failed to fetch meets:", e); }
    };
    fetchMeets();
  }, []);

  // Fetch communities from backend API
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await fetch(`${API_URL}/communities`);
        if (res.ok) setCommunities(await res.json());
      } catch (e) { console.error("Failed to fetch communities:", e); }
    };
    fetchCommunities();
  }, []);

  // Intercept email verification links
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
        return <Profile setActiveTab={setActiveTab} profile={profile} meets={meets} />
      case 'MyMeets':
        return <MyMeets setActiveTab={setActiveTab} setSelectedMeet={setSelectedMeet} meets={meets} profile={profile} />
      case 'MyEvents':
        return <MyEvents setActiveTab={setActiveTab} setSelectedEvent={setSelectedEvent} events={events} profile={profile} myEventBookings={myEventBookings} />
      case 'Host':
        return <HostMeet setActiveTab={setActiveTab} setMeets={setMeets} profile={profile} communities={communities} />
      case 'HostEvent':
        return <HostEvent setActiveTab={setActiveTab} setEvents={setEvents} profile={profile} communities={communities} />
      case 'EOMembership':
        return <EOMembership setActiveTab={setActiveTab} />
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
          setMeets={setMeets}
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
