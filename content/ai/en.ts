import type { ArticlesFor } from "./types";

export const en: ArticlesFor<"en"> = {
  handbook: {
    title: "AI Plays TFT: The Complete Guide to AI Agents, Coach Tools & Climbing Faster",
    description: "The intersection of Artificial Intelligence and Teamfight Tactics (TFT) has become one of the hottest topics in auto-battler gaming.",
    card: "The complete guide to TFT AI coaches",
    headline: "AI Plays TFT: The Complete Guide to AI Agents, Coach Tools & Climbing Faster",
    intro: [
      "The intersection of Artificial Intelligence and Teamfight Tactics (TFT) has become one of the hottest topics in auto-battler gaming. From an AI agent hitting Rank 1 on China's mobile TFT ladder to the rise of real-time TFT AI coach tools, players everywhere are asking the same questions: How does AI play TFT? Can I use an AI tool to climb faster? And will Riot ban me for it?",
      "This ultimate guide breaks down everything you need to know about AI playing TFT, compares the safest AI companion tools, and shows you how to steal Challenger-level positioning secrets from machines."
    ],
    sections: [
      {
        id: "ai-agents",
        heading: "1. Can AI Actually Play TFT? (AI Bots vs. Human Challengers)",
        paragraphs: [
          "Unlike traditional esports such as League of Legends or StarCraft II—where AI dominates through superhuman reaction speeds and high APM (actions per minute)—TFT is a game of incomplete information, probability management, and long-term economy planning.",
          "For years, developers struggled to build a strong TFT AI agent because of three massive challenges:"
        ],
        points: [
          [
            "RNG and Hidden Information:",
            "No model can predict exact future shop odds, carousel items, or which opponent you will face next."
          ],
          [
            "Constant Patch Volatility:",
            "Riot patches TFT every two weeks and introduces brand-new Sets regularly. Traditional machine learning bots quickly become outdated when traits and champions change."
          ],
          [
            "High-Pressure Pivoting:",
            "Selling a contested board and rolling down 60 gold at Level 8 in under 30 seconds requires adaptive intuition."
          ]
        ],
        tip: "Despite these hurdles, modern reinforcement learning models have proven they can master the game—most famously demonstrated when a TFT AI climbed to the #1 Challenger spot in China's mobile ranked ladder, frequently beating stronger boards purely through calculated positioning and combat math."
      },
      {
        id: "bot-vs-coach",
        heading: "2. AI Bot vs. TFT AI Coach: What’s the Difference?",
        paragraphs: [
          "Many players confuse autonomous AI bots with AI coaching tools. Understanding the difference is critical for keeping your Riot account safe."
        ],
        table: [
          [
            "Feature",
            "Autonomous AI Bot (Auto-Play)",
            "TFT AI Coach / Companion"
          ],
          [
            "How It Works",
            "Automatically clicks, buys units, rolls, and positions boards",
            "Reads screen data/overlays to suggest augments, items, and econ timing"
          ],
          [
            "Skill Improvement",
            "None (you aren't playing the game)",
            "High (teaches meta logic, item slams, and leveling intervals)"
          ],
          [
            "Riot Games Status",
            "Strictly Banned (Permanent Account Ban)",
            "Allowed (Must not automate inputs or show hidden data)"
          ]
        ]
      },
      {
        id: "tools",
        heading: "3. Best AI Tools & Companions for TFT Players",
        paragraphs: [
          "If you want to leverage AI legally, focus on real-time AI companions and data-driven overlays that act like a personal Challenger mentor:"
        ],
        points: [
          [
            "Predictive Overlays (MetaTFT, Tactics.tools):",
            "These platforms use massive match datasets and predictive algorithms to display live augment win rates, optimal item combinations, and exact combat win percentages."
          ],
          [
            "Real-Time AI Screen Companions:",
            "Newer TFT AI coach apps monitor your gold, HP, and win/loss streaks directly from your screen. Instead of static tier lists, they give dynamic nudges—such as reminding you to level up on Stage 4-2 or hold gold for an econ breakpoint."
          ],
          [
            "Post-Game AI VOD & Match Review:",
            "AI-driven analytics tools scan your match history to pinpoint recurring leaks, such as holding too many components past Stage 3, greeding for BiS (Best in Slot) items, or forcing contested comps."
          ]
        ],
        tip: "Pro Tip: Never rely blindly on an overlay's highest win-rate number. Treat your TFT AI tool as a second opinion—always scout your lobby first before committing to a trait or augment."
      },
      {
        id: "positioning",
        heading: "4. 3 Positioning Secrets You Can Steal from Rank 1 TFT AI",
        paragraphs: [
          "One of the biggest breakthroughs from studying high-elo AI plays TFT games is how differently machines approach board layouts. You can apply these three AI positioning habits immediately:"
        ],
        points: [
          [
            "Bait Units for Aggro Manipulation:",
            "Human players tend to group tanks neatly in a single row. AI frequently isolates a cheap 1-cost unit on the opposite side of the board to pull enemy melee carries and disrupt their pathing."
          ],
          [
            "Staggered Frontline Spacing:",
            "Leaving a single empty hex between key frontline champions prevents enemy AoE (Area of Effect) spells from hitting your entire tank line at once, buying your backline crucial extra casts."
          ],
          [
            "Micro-Adjusting Until the Final Second:",
            "While humans get comfortable leaving their carry in one corner all game, AI constantly calculates the highest-probability matchup and shifts carries by 1–2 hexes to dodge straight-line crowd control."
          ]
        ]
      },
      {
        id: "faq",
        heading: "5. Frequently Asked Questions (FAQ)",
        faq: [
          [
            "Is using a TFT AI coach bannable by Riot Games?",
            "No, as long as the tool only displays publicly available statistics, overlays, or post-game advice. Riot Games strictly bans any AI bot or auto-roll script that controls your mouse, automates clicks, or reads hidden game memory."
          ],
          [
            "Can a free AI coach help me reach Challenger in TFT?",
            "Yes—free statistical overlays and post-game AI analysis tools are more than enough to help you spot economy mistakes, optimize itemization, and reach Master or Challenger. However, true high-elo climbing still requires manual scouting and flexible pivoting."
          ],
          [
            "Why did the Rank 1 TFT AI in China win with weaker boards?",
            "Instead of relying purely on high-rolling 3-star champions, the AI maximized combat efficiency through counter-intuitive positioning, forcing enemy carries to waste seconds walking or targeting sacrificial units."
          ]
        ]
      }
    ]
  },
  positioning: {
    title: "How an AI Hit Rank 1 in TFT China Using \"Impossible\" Positioning",
    description: "A TFT AI just topped China's mobile ranked ladder by overcoming huge board deficits with bizarre positioning. Learn the 3 key positioning secrets you can steal for your games!",
    card: "Three positioning secrets from TFT AI",
    headline: "How an AI Topped TFT's Ranked Ladder (And 3 Positioning Secrets You Can Steal)",
    intro: [
      "The Teamfight Tactics community was recently stunned when an AI agent claimed the #1 spot on China's mobile TFT ranked ladder. What shocked Challenger players wasn't its luck with augments or item economy—it was how the AI consistently overcame massive gaps in board strength through positioning alone.",
      "By ignoring conventional \"pro player habits,\" this AI unlocked counter-intuitive ways to manipulate unit targeting and pathing. Here is what happened and how you can apply these AI positioning principles to climb faster."
    ],
    sections: [
      {
        id: "conventional",
        heading: "Why Did Conventional Pro Positioning Lose to AI?",
        paragraphs: [
          "Human players rely heavily on \"muscle memory\" and visual templates (e.g., always clumping in the bottom-left corner, always putting the main tank directly in front of the enemy tank).",
          "The TFT AI has zero bias. It runs thousands of combat simulations per second, discovering bizarre-looking frontline splits and backline bait setups that force enemy carries to waste 2–3 seconds walking around the board."
        ]
      },
      {
        id: "positioning",
        heading: "3 AI Positioning Secrets to Win \"Lost\" Fights",
        points: [
          [
            "Sacrificial Bait Units (Aggro Manipulation):",
            "Instead of placing all tanks in a neat horizontal line, the AI frequently isolates a low-value 1-cost unit on the opposite side of the board to drag away enemy assassins or melee carries."
          ],
          [
            "Staggered Frontline Gaps:",
            "Leaving a single empty hex in the middle of your frontline breaks enemy AoE (Area of Effect) abilities. Even if your main tank is weaker on paper, splitting the enemy's splash damage buys your backline crucial extra casts."
          ],
          [
            "Dynamic Corner Swapping:",
            "Human players hate moving their entire board in the last 3 seconds. The AI constantly evaluates exact scouting probabilities and micro-shifts its carry by 1 or 2 hexes to dodge straight-line crowd control."
          ]
        ]
      },
      {
        id: "companions",
        heading: "Can You Use a Real-Time AI Companion to Do This?",
        paragraphs: [
          "While autonomous bots playing on your behalf remain strictly against Riot’s rules, a new wave of TFT AI Companions now helps players make sharper decisions. Unlike old-school static tier lists, modern AI screen-reading companions watch your gold, win/loss streaks, and HP in real time to coach you on when to pivot, level, or roll down—without touching your mouse or breaking Terms of Service."
        ]
      }
    ]
  },
  agents: {
    title: "AI Plays TFT: Can Artificial Intelligence Master Teamfight Tactics?",
    description: "Discover how AI plays TFT, the best AI coach tools to climb ranks faster, and whether Riot allows AI bots in Teamfight Tactics. Read the full 2027 guide!",
    card: "Can artificial intelligence master TFT?",
    headline: "AI Plays TFT: How Artificial Intelligence Is Changing Teamfight Tactics",
    intro: [
      "Teamfight Tactics (TFT) is widely considered one of the most complex auto-battlers in gaming—often compared to poker mixed with chess. With thousands of possible board states, augments, and item combinations, a burning question has emerged in the community: Can an AI play TFT better than Challenger players?",
      "In this guide, we’ll explore the current state of AI agents playing TFT, the best AI coach tools available right now, and Riot Games' strict rules regarding AI bots."
    ],
    sections: [
      {
        id: "decisions",
        heading: "Can AI Actually Play TFT?",
        paragraphs: [
          "Unlike League of Legends or StarCraft II—where AI relies heavily on mechanical reflexes and APM (actions per minute)—TFT is purely about probability, economy management, and long-term decision-making.",
          "To play TFT autonomously, an AI model must solve three massive hurdles:"
        ],
        points: [
          [
            "Hidden Information:",
            "Unlike chess, you don't know your opponents' exact future rolls or augments."
          ],
          [
            "Patch Volatility:",
            "Riot updates TFT every two weeks and releases entirely new Sets every few months. An AI trained on the current meta becomes obsolete quickly if it cannot adapt via Reinforcement Learning."
          ],
          [
            "Real-Time Pivoting:",
            "Knowing when to abandon a contested trait and roll down all your gold at Level 8 is an intuition-heavy skill that current LLMs still struggle to execute seamlessly under time pressure."
          ]
        ]
      },
      {
        id: "tools",
        heading: "Top AI Coach Tools for TFT Players",
        paragraphs: [
          "While fully autonomous \"AI bots\" playing on your behalf are strictly banned, AI coaching tools are booming. These tools analyze match data in real-time to act as your personal Challenger mentor:"
        ],
        points: [
          [
            "Data-Driven Overlays (MetaTFT, Tactics.tools):",
            "They use predictive algorithms to calculate your exact win percentage, recommend optimal item slams, and identify the highest-EV (Expected Value) augments."
          ],
          [
            "Post-Game AI Analysis:",
            "Newer AI coach platforms review your match history to pinpoint critical mistakes—such as holding too much gold past Stage 4-2, rolling at the wrong level, or positioning your carry poorly against crowd control."
          ]
        ]
      },
      {
        id: "rules",
        heading: "Is Using an AI Tool or Bot Allowed by Riot Games?",
        paragraphs: [
          "This is the most crucial rule for any player exploring AI tools for TFT:"
        ],
        points: [
          [
            "Allowed (Legal):",
            "Third-party overlays that display public statistics, item recipes, and augment win rates (provided they do not automate inputs or give hidden information)."
          ],
          [
            "Strictly Banned (Illegal):",
            "Any AI bot that automatically clicks, buys units, rolls, or plays the game for you. Riot’s Vanguard anti-cheat actively detects automated scripts and will permanently ban accounts using autonomous AI players."
          ]
        ],
        tip: "Key Takeaway: Use AI to learn and analyze your gameplay, never to automate your clicks."
      }
    ]
  }
};
