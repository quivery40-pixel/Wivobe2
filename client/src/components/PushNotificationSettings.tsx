import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, TestTube } from "lucide-react";
import { usePushNotifications } from "@/hooks/usePushNotifications";

export function PushNotificationSettings() {
  const {
    isSupported,
    isSubscribed,
    isLoading,
    subscribe,
    unsubscribe,
    testNotification
  } = usePushNotifications();

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            Notificaciones Push
          </CardTitle>
          <CardDescription>
            Tu navegador no soporta notificaciones push o no estás usando HTTPS.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notificaciones Push
          {isSubscribed && (
            <Badge variant="default" className="ml-2">
              Activo
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          Recibe notificaciones cuando tengas nuevos mensajes, incluso con la app cerrada.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {!isSubscribed ? (
            <Button 
              onClick={subscribe} 
              disabled={isLoading}
              className="flex items-center gap-2"
              data-testid="button-subscribe-notifications"
            >
              <Bell className="h-4 w-4" />
              {isLoading ? "Activando..." : "Activar Notificaciones"}
            </Button>
          ) : (
            <Button 
              variant="outline" 
              onClick={unsubscribe} 
              disabled={isLoading}
              className="flex items-center gap-2"
              data-testid="button-unsubscribe-notifications"
            >
              <BellOff className="h-4 w-4" />
              {isLoading ? "Desactivando..." : "Desactivar"}
            </Button>
          )}
          
          {isSubscribed && (
            <Button 
              variant="secondary" 
              onClick={testNotification}
              disabled={isLoading}
              className="flex items-center gap-2"
              data-testid="button-test-notification"
            >
              <TestTube className="h-4 w-4" />
              Probar
            </Button>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>¿Cómo funciona?</strong>
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Recibirás una notificación cada vez que alguien te envíe un mensaje</li>
            <li>Las notificaciones aparecen incluso si tienes la app cerrada</li>
            <li>Puedes hacer clic en la notificación para ir directamente al chat</li>
            <li>Todas las notificaciones son privadas y seguras</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}