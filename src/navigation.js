export const navigation = [
  {
    to: "/dashboard",
    label: "Dashboard",
    title: "Dashboard",
    subtitle: "Overview of your accounts",
    icon: "home",
  },
  {
    to: "/transfer",
    label: "Transfers",
    title: "Money transfer",
    subtitle: "Send money to a beneficiary",
    icon: "transfers",
  },
  {
    to: "/benificiary",
    label: "Beneficiaries",
    title: "Beneficiaries",
    subtitle: "Accounts you pay often",
    icon: "people",
  },
  {
    to: "/profile",
    label: "Profile",
    title: "Profile",
    subtitle: "Your customer details",
    icon: "user",
  },
];

export function findNavItem(pathname) {
  return navigation.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
}
