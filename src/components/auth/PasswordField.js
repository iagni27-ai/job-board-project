
"use client";

import { useState } from "react";
import FormField from "@/components/auth/FormField";

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      {...props}
      type={visible ? "text" : "password"}
      suffix={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          aria-controls={props.id}
          className="px-2 py-1 text-xs font-semibold text-[#8a8175] transition-colors hover:text-[#a65f40] focus-visible:outline-2 focus-visible:outline-[#a65f40]"
        >
          {visible ? "Sembunyikan" : "Lihat"}
        </button>
      }
    />
  );
}
