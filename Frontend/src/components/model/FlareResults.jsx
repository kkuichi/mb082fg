import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Activity, Flame, TrendingUp, BarChart3 } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceDot } from 'recharts';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const FlareResults = ({ results, threshold, totalAnomalies, totalRows }) => {
  const { language } = useLanguage();

  if (!results || results.length === 0) {
    return (
      <Card variant="glass">
        <CardContent className="py-8 text-center text-muted-foreground">
          <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">
            {language === 'en'
              ? 'No data found for the selected time window.'
              : 'Pre vybrané časové okno sa nenašli žiadne dáta.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const formatDateTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(language === 'en' ? 'en-GB' : 'sk-SK', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(language === 'en' ? 'en-GB' : 'sk-SK', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });
  };

  const frequencies = [
    { key: '20.27kHz_delta_abs', label: '20.27 kHz Δabs', color: 'hsl(210, 80%, 55%)' },
    { key: '23.4kHz_delta_abs', label: '23.4 kHz Δabs', color: 'hsl(150, 70%, 45%)' },
    { key: '22.1kHz_delta_abs', label: '22.1 kHz Δabs', color: 'hsl(45, 90%, 50%)' },
    { key: '19.8kHz_delta_abs', label: '19.8 kHz Δabs', color: 'hsl(280, 70%, 55%)' },
    { key: '24kHz_delta_abs', label: '24 kHz Δabs', color: 'hsl(350, 75%, 55%)' },
  ];

  const flareCount = results.filter(r => r.label === 1).length;
  const avgDelta = results.reduce((sum, r) => sum + (r['20.27kHz_delta_abs'] || 0), 0) / results.length;
  const flareRatio = ((flareCount / results.length) * 100).toFixed(1);

  return (
    <div className="space-y-4">

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card variant="glass">
          <CardContent className="p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <Flame className="w-4 h-4 text-destructive" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{language === 'en' ? 'Flares' : 'Erupcie'}</p>
              <p className="text-lg font-bold text-foreground">{flareCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{language === 'en' ? 'Total rows' : 'Celkom riadkov'}</p>
              <p className="text-lg font-bold text-foreground">{results.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/50">
              <TrendingUp className="w-4 h-4 text-accent-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{language === 'en' ? 'Avg Δabs (20.27kHz)' : 'Priem. Δabs (20.27kHz)'}</p>
              <p className="text-lg font-bold text-foreground">{avgDelta.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <Activity className="w-4 h-4 text-destructive" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{language === 'en' ? 'Flare ratio' : 'Podiel erupcií'}</p>
              <p className="text-lg font-bold text-foreground">{flareRatio}%</p>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card variant="glass">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            {language === 'en' ? 'Signal Timeline' : 'Časový priebeh signálu'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          <Tabs defaultValue="20.27kHz_delta_abs">
            <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
              {frequencies.map(f => (
                <TabsTrigger key={f.key} value={f.key} className="text-xs">{f.label}</TabsTrigger>
              ))}
            </TabsList>
            {frequencies.map(f => {
              const chartData = results.map(row => ({
                time: formatTime(row.hour),
                value: row[f.key],
                isFlare: row.label === 1,
              }));
              const flarePoints = chartData.filter(d => d.isFlare);

              return (
                <TabsContent key={f.key} value={f.key}>
                  <ChartContainer config={{ value: { label: f.label, color: f.color } }} className="h-[250px] w-full">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="time" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={50} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="value" stroke={f.color} strokeWidth={2} dot={false} />
                      {flarePoints.map((pt, i) => (
                        <ReferenceDot key={i} x={pt.time} y={pt.value} r={5} fill="hsl(var(--destructive))" stroke="none" />
                      ))}
                    </LineChart>
                  </ChartContainer>
                  <div className="mt-4 p-3 bg-muted/30 rounded-lg border border-border/50">
                    <p className="text-xs font-semibold mb-2 text-foreground">
                      {language === 'en' ? 'Legend:' : 'Legenda:'}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-8 h-0.5 rounded" style={{ backgroundColor: f.color }} />
                        <span className="text-muted-foreground">
                          {language === 'en' ? 'Absolute signal change (delta) over time' : 'Absolútna zmena signálu (delta) v čase'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="inline-block w-3 h-3 rounded-full bg-destructive" />
                        <span className="text-muted-foreground">
                          {language === 'en' ? 'Detected solar flare (label = 1)' : 'Detekovaná slnečná erupcia (label = 1)'}
                        </span>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardContent className="p-0 sm:p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs whitespace-nowrap">
                    {language === 'en' ? 'Date/Time' : 'Dátum/Čas'}
                  </TableHead>
                  <TableHead className="text-xs text-right whitespace-nowrap">20.27kHz Δabs</TableHead>
                  <TableHead className="text-xs text-right whitespace-nowrap">23.4kHz Δabs</TableHead>
                  <TableHead className="text-xs text-right whitespace-nowrap">22.1kHz Δabs</TableHead>
                  <TableHead className="text-xs text-right whitespace-nowrap">19.8kHz Δabs</TableHead>
                  <TableHead className="text-xs text-right whitespace-nowrap">24kHz Δabs</TableHead>
                  <TableHead className="text-xs text-center whitespace-nowrap">Label</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((row, idx) => (
                  <TableRow key={idx} className={row.label === 1 ? 'bg-destructive/5' : ''}>
                    <TableCell className="text-xs font-mono whitespace-nowrap">
                      {formatDateTime(row.hour)}
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono">{row['20.27kHz_delta_abs']?.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">{row['23.4kHz_delta_abs']?.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">{row['22.1kHz_delta_abs']?.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">{row['19.8kHz_delta_abs']?.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">{row['24kHz_delta_abs']?.toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={row.label === 1 ? 'destructive' : 'outline'} className="text-[10px] px-1.5">
                        {row.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FlareResults;
