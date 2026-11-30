export const navigation = [
  {
    label: "Character",
    icon: "character",
    items: [
      { label: "History Logs", href: "/character/history-logs", icon: "history" },
      { label: "Character Search", href: "/character/character-search", icon: "search" },
      { label: "My Character", href: "/character/my-character", icon: "user" },
      { label: "Fix Character", href: "/character/fix-character", icon: "fix" },
    ],
  },
  {
    label: "Account",
    icon: "user",
    items: [
      { label: "2FA Auth", href: "/account/2fa-auth", icon: "shield" },
      { label: "Change PIN", href: "/account/change-pin", icon: "pin" },
      { label: "Change Password", href: "/account/change-password", icon: "lock" },
    ],
  },
  {
    label: "Server",
    icon: "server",
    items: [
      { label: "Banned Users", href: "/server/banned-users", icon: "ban" },
      { label: "Chip War History", href: "/server/chip-war-history", icon: "flag" },
      { label: "Council List", href: "/server/council-list", icon: "crown" },
      { label: "Leaderboard", href: "/server/leaderboard", icon: "trophy" },
      { label: "Server Status", href: "/server/server-status", icon: "activity" },
      { label: "Server Wealth", href: "/server/server-wealth", icon: "coin" },
    ],
  },
] as const;
