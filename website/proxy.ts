import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";


export async function proxy(
  request: NextRequest
) {

  const { pathname } =
    request.nextUrl;


  const response =
    NextResponse.next();



  response.headers.set(
    "x-pathname",
    pathname
  );



  const publicRoutes = [

    "/login",

    "/admin-login",

    "/register",

    "/api",

    "/_next",

    "/favicon.ico",

  ];



  const isPublic =
    publicRoutes.some(
      (route) =>
        pathname.startsWith(route)
    );



  if (isPublic) {

    return response;

  }





  if (
    pathname.startsWith("/admin")
  ) {


    const session =
      request.cookies.get(
        "session"
      )?.value;



    if (!session) {

      return NextResponse.redirect(
        new URL("/admin-login", request.url)
      );

    }

    if (!process.env.AUTH_SECRET) {
      return NextResponse.redirect(
        new URL("/admin-login", request.url)
      );
    }

    let role: unknown = null;

    try {
      const { payload } = await jwtVerify(
        session,
        new TextEncoder().encode(process.env.AUTH_SECRET)
      );
      role = payload.role;
    } catch {
      role = null;
    }

    if (role !== "ADMIN") {
      return NextResponse.redirect(
        new URL("/admin-login", request.url)
      );
    }

  }





  return response;

}




export const config = {

  matcher: [

    "/((?!_next/static|_next/image|favicon.ico).*)",

  ],

};