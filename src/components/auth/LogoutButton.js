import { logout } from "@/app/actions/auth";

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="border border-[#ded6ca] bg-white px-4 py-2.5 text-xs font-semibold text-[#655d52] transition-colors hover:border-[#a65f40] hover:text-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]"
      >
        Keluar dari akun
      </button>
    </form>
  );
}