import { createFileRoute } from '@tanstack/react-router'
import HeaderGradient from '../../../components/header/HeaderGradient'
import { useState } from "react";

export const Route = createFileRoute('/_app/create/addPlace')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
  <div>
    <HeaderGradient title='Sportplatz hinzufügen'/>
      
  </div>
  );
}
