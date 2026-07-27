/* eslint-disable no-redeclare */
import type { ChipColorVariant } from "@/types/dashboard";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "completed":
      return "Selesai";
    case "cancelled":
      return "Batal";
    case "confirmed":
      return "Dikonfirmasi";
    case "in_progress":
      return "Diproses";
    case "pending":
      return "Menunggu";
    default:
      return status;
  }
}

export function getOrderStatusColor(status: OrderStatus, custom: true): string;
export function getOrderStatusColor(
  status: OrderStatus,
  custom?: false,
): ChipColorVariant;
export function getOrderStatusColor(
  status: OrderStatus,
  custom: boolean = false,
): ChipColorVariant | string {
  switch (status) {
    case "completed":
      return custom ? "bg-secondary-100 text-secondary-600" : "success";
    case "cancelled":
      return custom ? "bg-danger-100 text-danger-600" : "danger";
    case "confirmed":
      return custom ? "bg-info-100 text-info-600" : "primary";
    case "in_progress":
      return custom ? "bg-[#EDECDE] text-[#5F5530]" : "yellow";
    default:
      return custom ? "bg-gray-100 text-gray-600" : "grey";
  }
}

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Batal" },
];
