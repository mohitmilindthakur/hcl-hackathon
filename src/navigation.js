export const navigation = [

   {
    to: "/Dashboard",
    label: "Dashboard",
    title: "Dashboard",
    subtitle: "Overview of your account",
    icon: "home",
  },
   {
    to: "/benificiary",
    label: "Beneficiaries",
    title: "Beneficiaries",
    subtitle: "Accounts you pay often",
    icon: "people",
  },
  {
    to: "/transfer",
    label: "Transfer",
    title: "Transfer",
    subtitle: "Move money between accounts",
    icon: "transfers",
  },
];

export function findNavItem(pathname) {
  return navigation.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
}
