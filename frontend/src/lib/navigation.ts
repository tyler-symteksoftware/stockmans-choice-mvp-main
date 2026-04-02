"use client";

import type { AuthRole, AuthUser } from "@/context/AuthContext";
import { ROUTES } from "@/lib/constants/routes";

export type NavAction = "login" | "logout";

export interface NavigationItem {
  id: string;
  label: string;
  href?: string;
  action?: NavAction;
  isActive?: (pathname: string) => boolean;
}

const browseLotsItem: NavigationItem = {
  id: "browse-lots",
  label: "Browse Lots",
  href: ROUTES.home,
  isActive: (pathname) => pathname === ROUTES.home,
};

const manageLotsItem: NavigationItem = {
  id: "manage-lots",
  label: "Manage Lots",
  href: ROUTES.adminLots,
  isActive: (pathname) =>
    pathname === ROUTES.adminLots || pathname.startsWith(`${ROUTES.adminLots}/`),
};

const bidderAccountsItem: NavigationItem = {
  id: "bidder-accounts",
  label: "Bidder Accounts",
  href: ROUTES.adminBidders,
  isActive: (pathname) =>
    pathname === ROUTES.adminBidders ||
    pathname.startsWith(`${ROUTES.adminBidders}/`),
};

const territoriesItem: NavigationItem = {
  id: "territories",
  label: "Territories",
  href: ROUTES.adminTerritories,
  isActive: (pathname) =>
    pathname === ROUTES.adminTerritories ||
    pathname.startsWith(`${ROUTES.adminTerritories}/`),
};

const sellersItem: NavigationItem = {
  id: "sellers",
  label: "Sellers",
  href: ROUTES.adminSellers,
  isActive: (pathname) =>
    pathname === ROUTES.adminSellers ||
    pathname.startsWith(`${ROUTES.adminSellers}/`),
};

const vaccinesItem: NavigationItem = {
  id: "vaccines",
  label: "Vaccines",
  href: ROUTES.adminVaccines,
  isActive: (pathname) =>
    pathname === ROUTES.adminVaccines ||
    pathname.startsWith(`${ROUTES.adminVaccines}/`),
};

const savedLotsItem: NavigationItem = {
  id: "saved-lots",
  label: "Saved Lots",
  href: ROUTES.bidderSavedLots,
  isActive: (pathname) =>
    pathname === ROUTES.bidderSavedLots ||
    pathname.startsWith(`${ROUTES.bidderSavedLots}/`),
};

const manageAccountItem: NavigationItem = {
  id: "manage-account",
  label: "Manage Account",
  href: ROUTES.bidderDashboard,
  isActive: (pathname) =>
    pathname === ROUTES.bidderDashboard || pathname === "/bidder",
};

const registerItem: NavigationItem = {
  id: "register",
  label: "Register",
  href: ROUTES.register,
  isActive: (pathname) => pathname === ROUTES.register,
};

const loginItem: NavigationItem = {
  id: "login",
  label: "Login",
  action: "login",
};

const logoutItem: NavigationItem = {
  id: "logout",
  label: "Logout",
  action: "logout",
};

export function getNavigationItems(role: AuthRole | null): NavigationItem[] {
  if (role === "admin") {
    return [browseLotsItem, manageLotsItem, bidderAccountsItem, sellersItem, territoriesItem, vaccinesItem, logoutItem];
  }

  if (role === "bidder") {
    return [browseLotsItem, savedLotsItem, manageAccountItem, logoutItem];
  }

  return [loginItem, registerItem];
}

export function getNavbarTitle(user: AuthUser | null): string {
  if (!user) {
    return "Stockmans Choice Auction";
  }

  if (user.role === "admin") {
    return `Stockmans Choice Auction - ${user.displayName} (Admin)`;
  }

  return `Stockmans Choice Auction - ${user.displayName} (#B${user.bidderNumber})`;
}

export function isNavigationItemActive(
  item: NavigationItem,
  pathname: string
): boolean {
  if (!item.href || !item.isActive) {
    return false;
  }

  return item.isActive(pathname);
}
