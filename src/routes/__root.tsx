import {createRootRoute, Outlet} from "@tanstack/react-router";
import SiteFooter from "../app/components/SiteFooter";
import SiteHeader from "../app/components/SiteHeader";

export const Route = createRootRoute({
    component: () => (
        <>
            <SiteHeader/>
            <main>
                <Outlet/>
            </main>
            <SiteFooter/>
        </>
    )
})