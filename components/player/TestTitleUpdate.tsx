"use client";

import { useEffect } from "react";

export default function TestTitleUpdate() {
  useEffect(() => {
    const testTitleUpdate = async () => {
      try {
        console.log("TestTitleUpdate: Testing title update");
        
        // Test với API test trước
        const response = await fetch('/api/test-player-metadata?region=vn&puuid=test123');
        console.log("TestTitleUpdate: Test API response status", response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log("TestTitleUpdate: Test data", data);
          
          const testTitle = `${data.gameName}#${data.tagLine} | TFT Guide`;
          console.log("TestTitleUpdate: Setting test title", testTitle);
          
          document.title = testTitle;
          
          // Kiểm tra sau 1 giây
          setTimeout(() => {
            console.log("TestTitleUpdate: Current title after 1s:", document.title);
          }, 1000);
        }
      } catch (error) {
        console.error("TestTitleUpdate: Error", error);
      }
    };

    testTitleUpdate();
  }, []);

  return (
    <div className="p-4 bg-yellow-100 border border-yellow-400 rounded">
      <h3 className="font-bold">Test Title Update</h3>
      <p>Check console for logs</p>
      <p>Current title: <span id="current-title">{typeof document !== 'undefined' ? document.title : 'Loading...'}</span></p>
    </div>
  );
} 