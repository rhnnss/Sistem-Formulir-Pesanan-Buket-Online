import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";

import { MESSAGE_TEMPLATES, type TemplateOccasion } from "./constants";

interface TemplateModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (message: string) => void;
}

export function TemplateModal({
  isOpen,
  onOpenChange,
  onSelectTemplate,
}: TemplateModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOccasion, setSelectedOccasion] = useState<
    TemplateOccasion | "all"
  >("all");
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);

  const occasions: Array<{
    value: TemplateOccasion | "all";
    label: string;
    emoji: string;
  }> = [
    { value: "all", label: "Semua", emoji: "✨" },
    { value: "birthday", label: "Ulang Tahun", emoji: "🎂" },
    { value: "love", label: "Romantis", emoji: "💕" },
    { value: "thanks", label: "Terima Kasih", emoji: "🙏" },
    { value: "anniversary", label: "Anniversary", emoji: "🎊" },
    { value: "congratulations", label: "Selamat", emoji: "🎉" },
    { value: "general", label: "Umum", emoji: "🌸" },
  ];

  const filteredTemplates = useMemo(() => {
    let filtered = MESSAGE_TEMPLATES;

    if (selectedOccasion !== "all") {
      filtered = filtered.filter((t) => t.occasion === selectedOccasion);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.message.toLowerCase().includes(query) ||
          t.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          t.occasionLabel.toLowerCase().includes(query),
      );
    }

    return filtered.sort((a, b) => b.usageCount - a.usageCount);
  }, [selectedOccasion, searchQuery]);

  const getMessageLength = (message: string): "short" | "medium" | "long" => {
    const length = message.length;
    if (length < 100) return "short";
    if (length < 200) return "medium";
    return "long";
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="full"
      scrollBehavior="inside"
      classNames={{
        wrapper: "md:items-center",
        base: "md:max-w-4xl",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="border-default-200 flex flex-col gap-1 border-b">
              <h2 className="text-lg font-bold">Template Kartu Ucapan</h2>
              <p className="text-default-500 text-xs font-normal">
                Pilih template & sesuaikan pesannya
              </p>
            </ModalHeader>
            <ModalBody className="gap-4 px-3 py-4">
              <Input
                placeholder="Cari kata kunci..."
                value={searchQuery}
                onValueChange={setSearchQuery}
                startContent={<Search className="text-default-400 h-4 w-4" />}
                variant="bordered"
                size="lg"
                isClearable
                onClear={() => setSearchQuery("")}
              />

              <div className="flex flex-wrap gap-2">
                {occasions.map((occ) => (
                  <Button
                    key={occ.value}
                    size="sm"
                    radius="full"
                    variant={selectedOccasion === occ.value ? "solid" : "flat"}
                    color={
                      selectedOccasion === occ.value ? "primary" : "default"
                    }
                    onPress={() => setSelectedOccasion(occ.value)}
                    className={
                      selectedOccasion === occ.value
                        ? "shadow-sm"
                        : "bg-default-100 hover:bg-default-200"
                    }
                  >
                    <span className="text-sm">
                      {occ.emoji} {occ.label}
                    </span>
                  </Button>
                ))}
              </div>

              <p className="text-default-500 text-xs">
                Menampilkan {filteredTemplates.length} template
              </p>

              {filteredTemplates.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredTemplates.map((template) => {
                    const lengthLabel = {
                      short: "Pendek",
                      medium: "Sedang",
                      long: "Panjang",
                    }[getMessageLength(template.message)];

                    return (
                      <motion.div
                        key={template.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card className="border-default-200 hover:border-primary border transition-all duration-200 hover:shadow-md">
                          <CardBody className="gap-3">
                            <div className="flex items-center gap-2">
                              <span className="bg-primary/10 text-primary rounded-full px-2 py-1 text-xs font-medium">
                                {template.emoji} {template.occasionLabel}
                              </span>
                            </div>

                            <p className="text-default-700 line-clamp-3 text-sm">
                              {template.message}
                            </p>

                            <div className="text-default-500 flex items-center gap-3 text-xs">
                              <span className="flex items-center gap-1">
                                📏 {lengthLabel}
                              </span>
                              <span className="flex items-center gap-1">
                                💬 Dipakai {template.usageCount}+ kali
                              </span>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="flat"
                                onPress={() => setExpandedTemplate(template.id)}
                                className="flex-1"
                              >
                                Lihat Selengkapnya
                              </Button>
                              <Button
                                size="sm"
                                color="primary"
                                onPress={() =>
                                  onSelectTemplate(template.message)
                                }
                                className="flex-1"
                              >
                                ✨ Gunakan
                              </Button>
                            </div>
                          </CardBody>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Search className="text-default-300 mb-3 h-12 w-12" />
                  <p className="text-default-600 text-sm font-medium">
                    Tidak ada template ditemukan
                  </p>
                  <p className="text-default-500 mt-1 text-xs">
                    Coba kata kunci lain atau pilih kategori berbeda
                  </p>
                </div>
              )}
            </ModalBody>
            <ModalFooter className="border-default-200 border-t">
              <Button color="primary" onPress={onClose}>
                Batal
              </Button>
            </ModalFooter>

            {expandedTemplate &&
              (() => {
                const template = MESSAGE_TEMPLATES.find(
                  (t) => t.id === expandedTemplate,
                );
                if (!template) return null;

                return (
                  <Modal
                    isOpen={true}
                    onOpenChange={() => setExpandedTemplate(null)}
                    placement="center"
                    size="lg"
                  >
                    <ModalContent>
                      {(onCloseExpanded) => (
                        <>
                          <ModalHeader className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{template.emoji}</span>
                              <span className="text-base font-semibold">
                                {template.occasionLabel}
                              </span>
                            </div>
                          </ModalHeader>
                          <ModalBody className="gap-4">
                            <p className="text-default-700 text-sm whitespace-pre-wrap">
                              {template.message}
                            </p>
                            <div className="text-default-500 flex items-center gap-3 text-xs">
                              <span>
                                📏{" "}
                                {getMessageLength(template.message) === "short"
                                  ? "Pendek"
                                  : getMessageLength(template.message) ===
                                      "medium"
                                    ? "Sedang"
                                    : "Panjang"}{" "}
                                ({template.message.length} karakter)
                              </span>
                              <span>
                                💬 Dipakai {template.usageCount}+ kali
                              </span>
                            </div>
                          </ModalBody>
                          <ModalFooter>
                            <Button variant="light" onPress={onCloseExpanded}>
                              Batal
                            </Button>
                            <Button
                              color="primary"
                              onPress={() => {
                                onSelectTemplate(template.message);
                                onCloseExpanded();
                                onClose();
                              }}
                            >
                              ✨ Gunakan Ini
                            </Button>
                          </ModalFooter>
                        </>
                      )}
                    </ModalContent>
                  </Modal>
                );
              })()}
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
