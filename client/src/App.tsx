import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './components/home/HomePage';
import { RoomPage } from './components/room/RoomPage';
import { CharacterListPage } from './components/character/CharacterListPage';
import { useSocket } from './hooks/useSocket';
import { useRoomStore } from './stores/roomStore';
import { useCharacterStore } from './stores/characterStore';
import { useChatStore } from './stores/chatStore';

function AppContent() {
  const navigate = useNavigate();
  const { createRoom, joinRoom, disconnect } = useSocket();
  const { roomCode } = useRoomStore();
  const { loadCharacters } = useCharacterStore();
  const { addSystemMessage } = useChatStore();

  // Load characters on mount
  useEffect(() => {
    loadCharacters();
  }, []);

  // Navigate to room when created/joined
  useEffect(() => {
    if (roomCode) {
      navigate(`/room/${roomCode}`);
    }
  }, [roomCode]);

  const handleCreateRoom = () => {
    createRoom();
  };

  const handleJoinRoom = (code: string) => {
    joinRoom(code);
  };

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/"
          element={
            <HomePage
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
            />
          }
        />
        <Route path="/room/:id" element={<RoomPage />} />
        <Route path="/characters" element={<CharacterListPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
