'use client';

import React from 'react';
import './globals.css';

export const metadata = {
  title: 'Task Master EA',
  description: 'Task Management for Executive Assistants with Google Calendar sync',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        {children}
      </body>
    </html>
  );
}
