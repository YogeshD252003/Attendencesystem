import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Navigation from './components/Navigation';
import StudentManagement from './components/StudentManagement';
import AttendanceCapture from './components/AttendanceCapture';
import AttendanceReports from './components/AttendanceReports';
import Settings from './components/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('students');

  const renderContent = () => {
    switch (activeTab) {
      case 'students':
        return <StudentManagement />;
      case 'attendance':
        return <AttendanceCapture />;
      case 'reports':
        return <AttendanceReports />;
      case 'settings':
        return <Settings />;
      default:
        return <StudentManagement />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Toaster position="top-right" />
      
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;