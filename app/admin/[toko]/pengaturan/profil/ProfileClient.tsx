"use client";

import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { addToast } from "@heroui/toast";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { HiEyeOff } from "react-icons/hi";
import { HiEye } from "react-icons/hi2";
import { MdEmail, MdLock } from "react-icons/md";
import { RiUser3Fill } from "react-icons/ri";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { BottomActionButtons } from "@/components/admin/bottom-action-buttons";
import { useAuth } from "@/lib/hooks/use-auth";
import { useUpdateProfile } from "@/lib/hooks/use-users";
import { createClient } from "@/lib/supabase/client";

type EditProfileContentProps = {
  toko: string;
};

const accountProfileSchema = {
  name: "",
  email: "",
};

type AccountProfileFormData = typeof accountProfileSchema;

export default function EditProfilePage() {
  const params = useParams();
  const toko = params.toko as string;
  return <EditProfileContent toko={toko} />;
}

function EditProfileContent({ toko }: EditProfileContentProps) {
  const { data: user, isLoading: isLoadingUser } = useAuth();
  const updateProfile = useUpdateProfile();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<AccountProfileFormData>({
    defaultValues: accountProfileSchema,
    mode: "onChange",
  });

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      reset({
        name: user.user_metadata?.full_name || user.user_metadata?.name || "",
        email: user.email || "",
      });
    }
  }, [user, reset]);

  const onUpdateProfile = useCallback(
    async (data: AccountProfileFormData) => {
      if (!data.name && !data.email) {
        return;
      }

      try {
        const result = await updateProfile.mutateAsync({
          name: data.name,
          email: data.email,
        });

        alert(result.message);
      } catch (error: any) {
        alert(error.message);
      }
    },
    [updateProfile],
  );

  const onUpdatePassword = async () => {
    if (!newPassword) {
      addToast({ title: "Password baru wajib diisi", color: "danger" });
      return;
    }
    if (newPassword.length < 6) {
      addToast({ title: "Password minimal 6 karakter", color: "danger" });
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast({ title: "Konfirmasi password tidak cocok", color: "danger" });
      return;
    }

    try {
      setIsUpdatingPassword(true);
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      addToast({ title: "Password sudah diubah", color: "success" });
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      addToast({
        title: "Gagal mengubah password",
        description: error.message,
        color: "danger",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const onSubmit = handleSubmit(onUpdateProfile);

  if (isLoadingUser) {
    return (
      <div className="relative flex flex-col">
        <AdminNavbar title="Edit Profil Akun" showBackButton />
        <div className="flex items-center justify-center p-8">
          <p>Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col">
      <AdminNavbar title="Edit Profil Akun" showBackButton />

      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-3 pb-6">
        {/* Info Akun */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <RiUser3Fill className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Informasi Akun</p>
              <p className="text-xs text-gray-500">
                Kelola informasi akun login Anda
              </p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="flex flex-col gap-3">
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Nama Lengkap"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: Budi Santoso"
                    variant="bordered"
                    isInvalid={!!errors.name}
                    errorMessage={errors.name?.message}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Email"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="email@contoh.com"
                    variant="bordered"
                    isInvalid={!!errors.email}
                    errorMessage={errors.email?.message}
                    endContent={<MdEmail className="text-gray-400" />}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>

        {/* Keamanan */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <MdLock className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Ubah Password Akun</p>
              <p className="text-xs text-gray-500">
                Gunakan password untuk login di perangkat lain
              </p>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col gap-3 p-0">
            <Input
              label="Password Baru"
              labelPlacement="outside-top"
              size="lg"
              placeholder="Minimal 6 karakter"
              variant="bordered"
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onValueChange={setNewPassword}
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <HiEyeOff className="text-gray-400" />
                  ) : (
                    <HiEye className="text-gray-400" />
                  )}
                </button>
              }
              classNames={{
                input: "text-sm",
                label: "text-sm font-medium",
              }}
            />
            <Input
              label="Konfirmasi Password Baru"
              labelPlacement="outside-top"
              size="lg"
              placeholder="Ulangi password"
              variant="bordered"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onValueChange={setConfirmPassword}
              classNames={{
                input: "text-sm",
                label: "text-sm font-medium",
              }}
            />
            <Button
              color="primary"
              size="lg"
              onPress={onUpdatePassword}
              className="w-full font-bold"
              isLoading={isUpdatingPassword}
            >
              Simpan Password Baru
            </Button>
          </CardBody>
        </Card>
      </form>

      <BottomActionButtons
        primaryButton={{
          label: "Simpan Perubahan",
          onClick: onSubmit,
          isLoading: updateProfile.isPending,
          isDisabled: !isDirty,
        }}
      />
    </div>
  );
}
