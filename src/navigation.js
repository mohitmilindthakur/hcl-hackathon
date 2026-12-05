export const navigation = [

   {
    to: "/dashboard",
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
];

export function findNavItem(pathname) {
  return navigation.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
}
