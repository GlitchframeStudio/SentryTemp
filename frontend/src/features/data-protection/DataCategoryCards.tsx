import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Progress } from '../../components/ui/Progress';
import { Database, FileText, DollarSign, Heart, Briefcase } from 'lucide-react';

interface DataCategory {
  name: string;
  files: number;
  risk: number; // 0-100
  type?: 'pii' | 'financial' | 'medical' | 'intellectual' | 'legal';
}

interface DataCategoryCardsProps {
  categories: DataCategory[];
  className?: string;
}

/**
 * Visual cards showing protected data categories
 * Displays file counts and risk levels
 */
export function DataCategoryCards({
  categories,
  className = '',
}: DataCategoryCardsProps) {
  const getCategoryIcon = (type?: string) => {
    switch (type) {
      case 'pii': return Database;
      case 'financial': return DollarSign;
      case 'medical': return Heart;
      case 'intellectual': return Briefcase;
      case 'legal': return FileText;
      default: return Database;
    }
  };

  const getRiskColor = (risk: number) => {
    if (risk >= 85) return 'text-red-500';
    if (risk >= 70) return 'text-orange-500';
    if (risk >= 50) return 'text-yellow-500';
    return 'text-primary';
  };

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="h-5 w-5 text-primary" />
          <span>Protected Data Categories</span>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {categories.map((category, index) => {
            const Icon = getCategoryIcon(category.type);
            const riskColor = getRiskColor(category.risk);

            return (
              <div
                key={index}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:border-white/20 hover:bg-white/10 transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-5 w-5 ${riskColor}`} />
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {category.name}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {(category.files ?? 0).toLocaleString()} files
                      </p>
                    </div>
                  </div>
                  <span className={`text-lg font-bold ${riskColor}`}>
                    {category.risk}%
                  </span>
                </div>

                {/* Risk Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Risk Level</span>
                    <span>{category.risk >= 85 ? 'Critical' : category.risk >= 70 ? 'High' : category.risk >= 50 ? 'Medium' : 'Low'}</span>
                  </div>
                  <Progress value={category.risk} className="h-2" />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

