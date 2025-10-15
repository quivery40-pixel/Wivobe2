import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import {
  FileText,
  Upload,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Info,
  Loader2,
  Download,
  Shield,
  AlertCircle,
  Clock
} from "lucide-react";

interface ContractIssue {
  type: 'error' | 'warning' | 'info';
  category: string;
  description: string;
  article?: string;
  suggestion: string;
}

interface ContractAnalysisResult {
  isValid: boolean;
  score: number;
  issues: ContractIssue[];
  recommendations: string[];
  summary: string;
  legalCompliance: {
    durationCompliance: boolean;
    depositCompliance: boolean;
    paymentMethodCompliance: boolean;
    terminationClauseCompliance: boolean;
    rentIncreaseCompliance: boolean;
  };
}

export default function ContractAnalysis() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ContractAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const analyzeContractMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('contract', file);

      // Simple session-based authentication
      const response = await fetch('/api/analyze-contract', {
        method: 'POST',
        body: formData,
        credentials: 'include', // Always include session cookies
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setAnalysisResult(data.analysis);
        setError(null);
        toast({
          title: "Análisis completado",
          description: "El contrato ha sido analizado exitosamente",
        });
      } else {
        throw new Error(data.message || 'Analysis failed');
      }
    },
    onError: (error) => {
      console.error('Error analyzing contract:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setError(errorMessage);
      toast({
        title: "Error en el análisis",
        description: errorMessage,
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['text/plain', 'application/pdf'];
      const isValidFile = allowedTypes.includes(file.type) || 
                         file.name.toLowerCase().endsWith('.txt') || 
                         file.name.toLowerCase().endsWith('.pdf');
      
      if (!isValidFile) {
        toast({
          title: "Archivo no válido",
          description: "Solo se permiten archivos de texto (.txt) y PDF (.pdf)",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Archivo muy grande",
          description: "El archivo debe ser menor a 10MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setError(null);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast({
        title: "Error",
        description: "Selecciona un archivo primero",
        variant: "destructive",
      });
      return;
    }

    setError(null);
    analyzeContractMutation.mutate(selectedFile);
  };

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getIssueColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const resetAnalysis = () => {
    setSelectedFile(null);
    setAnalysisResult(null);
    setError(null);
    const fileInput = document.getElementById('contract-file') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="h-5 w-5" />
          <span>Análisis Legal de Contratos</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Sube tu contrato de alquiler (.txt o .pdf) y obtén un análisis legal automático basado en la legislación española vigente
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload Section */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="contract-file">Subir Contrato</Label>
            <div className="mt-1 flex items-center space-x-4">
              <Input
                id="contract-file"
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileSelect}
                disabled={analyzeContractMutation.isPending}
                className="flex-1"
                data-testid="input-contract-file"
              />
              <Button
                onClick={handleAnalyze}
                disabled={!selectedFile || analyzeContractMutation.isPending}
                className="min-w-[120px]"
                data-testid="button-analyze-contract"
              >
                {analyzeContractMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Analizar
                  </>
                )}
              </Button>
            </div>
          </div>

          {selectedFile && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{selectedFile.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({(selectedFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            </div>
          )}

          {analyzeContractMutation.isPending && (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                Analizando tu contrato con inteligencia artificial... Esto puede tomar unos momentos.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Analysis Results */}
        {analysisResult && (
          <div className="space-y-6">
            <Separator />
            
            {/* Score and Summary */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Resultado del Análisis</h3>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getScoreColor(analysisResult.score)}`}>
                      {analysisResult.score}/100
                    </div>
                    <div className="text-xs text-muted-foreground">Puntuación</div>
                  </div>
                  <Badge variant={analysisResult.isValid ? "default" : "destructive"}>
                    {analysisResult.isValid ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Válido
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3 w-3 mr-1" />
                        Requiere Revisión
                      </>
                    )}
                  </Badge>
                </div>
              </div>

              <Progress value={analysisResult.score} className="h-2" />

              <Alert className={analysisResult.isValid ? "border-green-200 bg-green-50" : "border-orange-200 bg-orange-50"}>
                <AlertDescription className="text-sm">
                  <strong>Resumen:</strong> {analysisResult.summary}
                </AlertDescription>
              </Alert>
            </div>

            {/* Legal Compliance */}
            <div className="space-y-3">
              <h4 className="font-semibold">Cumplimiento Legal</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(analysisResult.legalCompliance).map(([key, value]) => (
                  <div key={key} className="flex items-center space-x-2 p-2 rounded border">
                    {value ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm">
                      {key === 'durationCompliance' && 'Duración del contrato'}
                      {key === 'depositCompliance' && 'Fianza y depósitos'}
                      {key === 'paymentMethodCompliance' && 'Métodos de pago'}
                      {key === 'terminationClauseCompliance' && 'Cláusulas de rescisión'}
                      {key === 'rentIncreaseCompliance' && 'Incrementos de renta'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Issues */}
            {analysisResult.issues.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold">Problemas Detectados</h4>
                <div className="space-y-3">
                  {analysisResult.issues.map((issue, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${getIssueColor(issue.type)}`}
                    >
                      <div className="flex items-start space-x-3">
                        {getIssueIcon(issue.type)}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm">{issue.category}</span>
                            {issue.article && (
                              <Badge variant="outline" className="text-xs">
                                {issue.article}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm">{issue.description}</p>
                          <p className="text-xs opacity-75">
                            <strong>Sugerencia:</strong> {issue.suggestion}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {analysisResult.recommendations.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold">Recomendaciones</h4>
                <div className="space-y-2">
                  {analysisResult.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                      <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex space-x-3 pt-4 border-t">
              <Button onClick={resetAnalysis} variant="outline">
                Analizar Otro Contrato
              </Button>
              <Button
                onClick={() => window.print()}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Imprimir Reporte</span>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}