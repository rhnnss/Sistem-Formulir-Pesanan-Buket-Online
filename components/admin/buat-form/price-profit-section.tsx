import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { AiFillCalculator } from "react-icons/ai";
import { RiMoneyDollarCircleFill, RiTruckFill } from "react-icons/ri";

import { OrderFormData } from "@/lib/schemas/order-form";
import { formatCurrency } from "@/lib/utils/order-form";

interface PriceProfitSectionProps {
  control: Control<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  formattedHargaJual: string;
  formattedKeuntungan: string;
  formattedShippingCost: string;
  modal: number;
}

export function PriceProfitSection({
  control,
  errors,
  formattedHargaJual,
  formattedKeuntungan,
  formattedShippingCost,
  modal,
}: PriceProfitSectionProps) {
  return (
    <>
      {/* Shipping Cost Section */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <RiTruckFill className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold">06. Ongkir</p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4 p-0">
          <Controller
            name="shippingCost"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-3">
                <Input
                  {...field}
                  label="Biaya Ongkir"
                  labelPlacement="outside"
                  placeholder="Contoh: 15000"
                  size="lg"
                  type="number"
                  variant="bordered"
                  classNames={{
                    label: "text-sm font-normal text-gray-700",
                  }}
                  isInvalid={!!errors.shippingCost}
                  errorMessage={errors.shippingCost?.message}
                  startContent={
                    <span className="text-small text-gray-400">Rp</span>
                  }
                  value={formattedShippingCost.replace(/Rp\s?/g, "")}
                  onValueChange={field.onChange}
                />
                <div className="flex flex-wrap gap-2">
                  {[10000, 12000, 15000].map((val) => (
                    <Button
                      key={val}
                      size="sm"
                      // variant="flat"
                      className="bg-primary-100/50 text-primary-700 hover:bg-primary-100 h-8 rounded-full px-4 text-xs font-semibold"
                      onPress={() => field.onChange(val.toString())}
                    >
                      {val / 1000}rb
                    </Button>
                  ))}
                </div>
              </div>
            )}
          />
        </CardBody>
      </Card>

      {/* Price & Profit Section */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <RiMoneyDollarCircleFill className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold">05. Harga Jual dan Profit</p>
            <p className="text-xs text-gray-400">Hitung estimasi keuntungan</p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4 p-0">
          <Controller
            name="hargaJual"
            control={control}
            render={({ field }) => (
              <Input
                label="Harga Jual"
                labelPlacement="outside"
                size="lg"
                variant="bordered"
                classNames={{
                  label: "text-sm font-normal text-gray-700",
                }}
                isInvalid={!!errors.hargaJual}
                errorMessage={errors.hargaJual?.message}
                startContent={
                  <span className="text-small text-gray-400">Rp</span>
                }
                value={formattedHargaJual.replace(/Rp\s?/g, "")}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            name="keuntungan"
            control={control}
            render={({ field }) => (
              <Input
                label="Keuntungan"
                labelPlacement="outside"
                size="lg"
                variant="bordered"
                classNames={{
                  label: "text-sm font-normal text-gray-700",
                }}
                isInvalid={!!errors.keuntungan}
                errorMessage={errors.keuntungan?.message}
                startContent={
                  <span className="text-small text-gray-400">Rp</span>
                }
                onChange={field.onChange}
                value={formattedKeuntungan.replace(/Rp\s?/g, "")}
                onValueChange={field.onChange}
              />
            )}
          />

          <div className="flex items-center justify-between rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <AiFillCalculator className="text-2xl text-gray-600" />
              <span className="text-sm text-gray-700">Estimasi Modal</span>
            </div>
            <span className="text-sm font-bold text-gray-700">
              {formatCurrency(modal)}
            </span>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
