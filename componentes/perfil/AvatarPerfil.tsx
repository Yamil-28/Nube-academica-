"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";

export default function AvatarPerfil({ revision, ancho, icono }: {
  revision?: string;
  ancho: number;
  icono: number;
}) {
  const [revisionConError, setRevisionConError] = useState<string>();
  if (!revision || revision === revisionConError) return <UserRound size={icono} aria-hidden="true" />;

  return (
    <Image
      src={`/api/perfil/foto?v=${revision}`}
      width={ancho}
      height={ancho}
      alt=""
      unoptimized
      onError={() => setRevisionConError(revision)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}
