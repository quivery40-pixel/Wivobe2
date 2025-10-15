import { useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import ImageUpload from "@/components/image-upload";

import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const BEDROOM_OPTIONS = ["1", "2", "3", "4", "5"] as const;
const BATHROOM_OPTIONS = ["1", "2", "3", "4"] as const;
const STATE_OPTIONS = ["para-reformar", "buen-estado", "reformado"] as const;

const DRAFT_KEY = "publish-property-draft";

const schema = z.object({
  title: z.string().min(3, "Mínimo 3 caracteres"),
  description: z
    .string()
    .max(3000, "Máximo 3000 caracteres")
    .optional()
    .or(z.literal("")),
  address: z.string().min(3, "Introduce una dirección válida"),
  city: z.string().min(2, "Introduce una ciudad válida"),
  postalCode: z.string().max(12).optional().or(z.literal("")),
  country: z.string().default("España"),
  surface: z
    .string()
    .refine(
      (v) => !!v && !Number.isNaN(Number.parseInt(v)),
      "Indica la superficie en m²",
    )
    .transform((v) => Number.parseInt(v)),
  bedrooms: z
    .enum(BEDROOM_OPTIONS, {
      errorMap: () => ({ message: "Selecciona habitaciones" }),
    })
    .transform((v) => (v === "5" ? 5 : Number.parseInt(v))),
  bathrooms: z
    .enum(BATHROOM_OPTIONS, {
      errorMap: () => ({ message: "Selecciona baños" }),
    })
    .transform((v) => (v === "4" ? 4 : Number.parseInt(v))),
  currentState: z.enum(STATE_OPTIONS, {
    errorMap: () => ({ message: "Selecciona estado" }),
  }),
  expectedRent: z
    .string()
    .refine(
      (v) => !!v && !Number.isNaN(Number(v)),
      "Indica la renta esperada en €",
    )
    // Mantener como string (decimal) para el backend, pero normalizamos formato
    .transform((v) => String(Number(v))),
  images: z.array(z.string()).max(10, "Máximo 10 imágenes").default([]),
});

type PropertyFormData = z.infer<typeof schema>;

export default function PublishProperty() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Form
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PropertyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      address: "",
      city: "",
      postalCode: "",
      country: "España",
      surface: "" as unknown as number, // será transformado por Zod; RHF acepta string inicial
      bedrooms: "1" as unknown as number,
      bathrooms: "1" as unknown as number,
      currentState: undefined as unknown as (typeof STATE_OPTIONS)[number],
      expectedRent: "" as unknown as string,
      images: [],
    } as any,
  });

  // --- Auth guard ---
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      toast({
        title: "No autenticado",
        description: "Necesitas iniciar sesión para publicar propiedades.",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }
    if (user.userType !== "owner") {
      toast({
        title: "Acceso denegado",
        description: "Solo los propietarios pueden publicar propiedades.",
        variant: "destructive",
      });
      setLocation("/");
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  // --- Borrador local ---
  // Cargar al entrar
  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        reset(parsed);
      } catch {
        // noop
      }
    }
  }, [reset]);

  // Guardado automático cada vez que el formulario cambia (ligero debounce implícito de RHF)
  const formValues = watch();
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(formValues));
  }, [formValues]);

  const clearDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
  }, []);

  // --- Mutación crear propiedad ---
  const createPropertyMutation = useMutation({
    mutationKey: ["create-property"],
    mutationFn: async (data: PropertyFormData) => {
      // data ya viene transformado por Zod
      const propertyData = {
        ...data,
        // backend: 4 baños o más = 4+
        bathrooms: data.bathrooms >= 4 ? data.bathrooms : data.bathrooms,
        bedrooms: data.bedrooms >= 5 ? data.bedrooms : data.bedrooms,
        isActive: true,
      };

      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(propertyData),
      });

      if (res.status === 401) throw new Error("UNAUTHORIZED");
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errorText}`);
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "¡Propiedad publicada!",
        description: "Tu propiedad ha sido publicada exitosamente.",
      });

      // invalidar listados relacionados
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });

      // limpiar y redirigir
      reset();
      clearDraft();
      setLocation("/owner-dashboard");
    },
    onError: (error: Error) => {
      if (error.message === "UNAUTHORIZED") {
        toast({
          title: "Sesión expirada",
          description: "Tu sesión ha expirado. Redirigiendo al login...",
          variant: "destructive",
        });
        setLocation("/login");
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo publicar la propiedad. Inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Create property error:", error);
    },
  });

  const saveDraft = useCallback(() => {
    // ya se guarda automáticamente, pero mostramos feedback explícito
    toast({
      title: "Borrador guardado",
      description: "Se ha guardado en este dispositivo.",
    });
  }, [toast]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"
          aria-label="Cargando"
        />
      </div>
    );
  }

  if (!isAuthenticated || !user || user.userType !== "owner") return null;

  const isBusy = isSubmitting || createPropertyMutation.isPending;

  return (
    <Layout>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1
            className="text-3xl font-bold text-foreground mb-2"
            data-testid="text-page-title"
          >
            Publicar Propiedad
          </h1>
          <p className="text-muted-foreground">
            Completa la información de tu propiedad para conectar con inversores
          </p>
        </div>

        <form
          onSubmit={handleSubmit((values) =>
            createPropertyMutation.mutate(values),
          )}
          className="space-y-8"
          noValidate
        >
          {/* Información Básica */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Información Básica
              </h2>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <Label htmlFor="title">Título de la propiedad *</Label>
                  <Controller
                    control={control}
                    name="title"
                    render={({ field }) => (
                      <Input
                        id="title"
                        placeholder="Ej: Apartamento luminoso en el centro"
                        data-testid="input-title"
                        aria-invalid={!!errors.title}
                        aria-describedby={
                          errors.title ? "title-error" : undefined
                        }
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                  {errors.title && (
                    <p
                      id="title-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Descripción</Label>
                  <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <Textarea
                        id="description"
                        rows={4}
                        placeholder="Describe tu propiedad, características especiales, ubicación, etc."
                        data-testid="textarea-description"
                        aria-invalid={!!errors.description}
                        aria-describedby={
                          errors.description ? "description-error" : undefined
                        }
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                  {errors.description && (
                    <p
                      id="description-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.description.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ubicación */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Ubicación
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="address">Dirección *</Label>
                  <Controller
                    control={control}
                    name="address"
                    render={({ field }) => (
                      <Input
                        id="address"
                        placeholder="Calle, número"
                        data-testid="input-address"
                        aria-invalid={!!errors.address}
                        aria-describedby={
                          errors.address ? "address-error" : undefined
                        }
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                  {errors.address && (
                    <p
                      id="address-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="city">Ciudad *</Label>
                  <Controller
                    control={control}
                    name="city"
                    render={({ field }) => (
                      <Input
                        id="city"
                        placeholder="Barcelona"
                        data-testid="input-city"
                        aria-invalid={!!errors.city}
                        aria-describedby={
                          errors.city ? "city-error" : undefined
                        }
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                  {errors.city && (
                    <p
                      id="city-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="postalCode">Código Postal</Label>
                  <Controller
                    control={control}
                    name="postalCode"
                    render={({ field }) => (
                      <Input
                        id="postalCode"
                        placeholder="08001"
                        data-testid="input-postal-code"
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                </div>

                <div>
                  <Label htmlFor="country">País</Label>
                  <Controller
                    control={control}
                    name="country"
                    render={({ field }) => (
                      <Input
                        id="country"
                        data-testid="input-country"
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalles */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Detalles de la Propiedad
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="surface">Superficie (m²) *</Label>
                  <Controller
                    control={control}
                    name="surface"
                    render={({ field }) => (
                      <Input
                        id="surface"
                        type="number"
                        inputMode="numeric"
                        placeholder="85"
                        className="mt-1"
                        data-testid="input-surface"
                        aria-invalid={!!errors.surface}
                        aria-describedby={
                          errors.surface ? "surface-error" : undefined
                        }
                        disabled={isBusy}
                        {...(field as any)}
                        onChange={(e) => field.onChange(e.target.value)} // mantener como string hasta Zod
                      />
                    )}
                  />
                  {errors.surface && (
                    <p
                      id="surface-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.surface.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label>Habitaciones *</Label>
                  <Controller
                    control={control}
                    name="bedrooms"
                    render={({ field }) => (
                      <Select
                        value={String(field.value ?? "")}
                        onValueChange={field.onChange}
                        disabled={isBusy}
                      >
                        <SelectTrigger
                          className="mt-1"
                          data-testid="select-bedrooms"
                          aria-invalid={!!errors.bedrooms}
                        >
                          <SelectValue placeholder="Selecciona" />
                        </SelectTrigger>
                        <SelectContent>
                          {BEDROOM_OPTIONS.map((v) => (
                            <SelectItem key={v} value={v}>
                              {v === "5"
                                ? "5+ habitaciones"
                                : `${v} habitación${v === "1" ? "" : "es"}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.bedrooms && (
                    <p className="mt-1 text-sm text-destructive">
                      {errors.bedrooms.message as string}
                    </p>
                  )}
                </div>

                <div>
                  <Label>Baños *</Label>
                  <Controller
                    control={control}
                    name="bathrooms"
                    render={({ field }) => (
                      <Select
                        value={String(field.value ?? "")}
                        onValueChange={field.onChange}
                        disabled={isBusy}
                      >
                        <SelectTrigger
                          className="mt-1"
                          data-testid="select-bathrooms"
                          aria-invalid={!!errors.bathrooms}
                        >
                          <SelectValue placeholder="Selecciona" />
                        </SelectTrigger>
                        <SelectContent>
                          {BATHROOM_OPTIONS.map((v) => (
                            <SelectItem key={v} value={v}>
                              {v === "4"
                                ? "4+ baños"
                                : `${v} baño${v === "1" ? "" : "s"}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.bathrooms && (
                    <p className="mt-1 text-sm text-destructive">
                      {errors.bathrooms.message as string}
                    </p>
                  )}
                </div>

                <div>
                  <Label>Estado actual *</Label>
                  <Controller
                    control={control}
                    name="currentState"
                    render={({ field }) => (
                      <Select
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={isBusy}
                      >
                        <SelectTrigger
                          className="mt-1"
                          data-testid="select-current-state"
                          aria-invalid={!!errors.currentState}
                        >
                          <SelectValue placeholder="Selecciona" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="para-reformar">
                            Para reformar
                          </SelectItem>
                          <SelectItem value="buen-estado">
                            Buen estado
                          </SelectItem>
                          <SelectItem value="reformado">Reformado</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.currentState && (
                    <p className="mt-1 text-sm text-destructive">
                      {errors.currentState.message as string}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="expectedRent">Renta esperada (€/mes) *</Label>
                  <Controller
                    control={control}
                    name="expectedRent"
                    render={({ field }) => (
                      <Input
                        id="expectedRent"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        placeholder="1200"
                        className="mt-1"
                        data-testid="input-expected-rent"
                        aria-invalid={!!errors.expectedRent}
                        aria-describedby={
                          errors.expectedRent ? "rent-error" : undefined
                        }
                        disabled={isBusy}
                        {...field}
                      />
                    )}
                  />
                  {errors.expectedRent && (
                    <p
                      id="rent-error"
                      className="mt-1 text-sm text-destructive"
                    >
                      {errors.expectedRent.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Imágenes */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Imágenes
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Sube hasta 10 imágenes de tu propiedad. La primera imagen será
                la principal.
              </p>

              <Controller
                control={control}
                name="images"
                render={({ field }) => (
                  <ImageUpload
                    images={field.value ?? []}
                    onChange={field.onChange}
                    maxImages={10}
                  />
                )}
              />
              {errors.images && (
                <p className="mt-2 text-sm text-destructive">
                  {errors.images.message as string}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Botones */}
          <div className="flex flex-col sm:flex-row justify-end sm:space-x-4 space-y-2 sm:space-y-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/owner-dashboard")}
              data-testid="button-cancel"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="outline"
              data-testid="button-save-draft"
            >
              Guardar Borrador
            </Button>
            <Button
              type="submit"
              disabled={createPropertyMutation.isPending}
              data-testid="button-publish"
            >
              {createPropertyMutation.isPending
                ? "Publicando..."
                : "Publicar Propiedad"}
            </Button>
          </div>
        </form>
      </div>

    </Layout>
  );
}
