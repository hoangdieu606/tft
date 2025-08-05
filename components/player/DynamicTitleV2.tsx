"use client";

import { useEffect, useRef } from "react";

interface DynamicTitleV2Props {
  region: string;
  puuid: string;
}

export default function DynamicTitleV2({ region, puuid }: DynamicTitleV2Props) {
  const hasUpdated = useRef(false);

  useEffect(() => {
    const updateTitle = async () => {
      try {
        
        const response = await fetch(`/api/player-metadata?region=${region}&puuid=${puuid}`);
        
        if (response.ok) {
          const playerData = await response.json();
          
          if (playerData?.gameName && playerData?.tagLine) {
            const newTitle = `${playerData.gameName}#${playerData.tagLine} | TFT Guide`;
            
            // Cập nhật title nhiều lần để đảm bảo
            document.title = newTitle;
            
            // Cập nhật meta description
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription) {
              metaDescription.setAttribute('content', `Xem thông tin người chơi ${playerData.gameName}#${playerData.tagLine}, lịch sử đấu và thống kê trong TFT.`);
            }
            
            hasUpdated.current = true;
            
            // Kiểm tra và cập nhật lại nếu cần
           /*  const checkAndUpdate = () => {
              if (document.title !== newTitle) {
                document.title = newTitle;
              }
            };
            
            // Kiểm tra sau 200ms, 500ms, và 1000ms
            setTimeout(checkAndUpdate, 200);
            setTimeout(checkAndUpdate, 500);
            setTimeout(checkAndUpdate, 1000); */
            
          } else {
            console.log("DynamicTitleV2: No gameName or tagLine found in player data");
          }
        } else {
          console.log("DynamicTitleV2: Response not ok", response.status, response.statusText);
        }
      } catch (error) {
        console.error("DynamicTitleV2: Error updating title:", error);
      }
    };

    // Chỉ update nếu chưa update
    if (!hasUpdated.current) {
      updateTitle();
    }
  }, [region, puuid]);

  return null;
} 