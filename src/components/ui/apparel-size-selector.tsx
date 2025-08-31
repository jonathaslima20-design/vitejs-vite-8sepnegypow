import { useState, useEffect } from 'react';
import { X, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface ApparelSizeSelectorProps {
  value: string[];
  onChange: (sizes: string[]) => void;
  maxSizes?: number;
}

const PREDEFINED_SIZES = [
  'PP', 'P', 'M', 'G', 'GG', 'XG', 'XXG'
];

export function ApparelSizeSelector({ value = [], onChange, maxSizes = 15 }: ApparelSizeSelectorProps) {
  const [customSize, setCustomSize] = useState('');
  const [newSize, setNewSize] = useState('');
  const [savedSizes, setSavedSizes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isStandardOpen, setIsStandardOpen] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const addSize = (size: string) => {
    const trimmedSize = size.trim().toUpperCase();
    if (!trimmedSize) return;
    
    if (value.includes(trimmedSize)) {
      return; // Size already exists
    }
    
    if (value.length >= maxSizes) {
      return; // Max sizes reached
    }
    
    onChange([...value, trimmedSize]);
  };

  const removeSize = (sizeToRemove: string) => {
    onChange(value.filter(size => size !== sizeToRemove));
  };

  const handleCustomSizeAdd = () => {
    if (customSize.trim()) {
      addSize(customSize);
      setCustomSize('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCustomSizeAdd();
    }
  };

  return (
    <div className="space-y-4">
      {/* Selected Sizes */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((size) => (
            <Badge key={size} variant="secondary" className="flex items-center gap-1">
              {size}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => removeSize(size)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {/* Tamanhos padrão - Seção colapsável */}
      <Collapsible open={isStandardOpen} onOpenChange={setIsStandardOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-between p-2 h-auto"
            type="button"
          >
            <span className="text-sm font-medium text-muted-foreground">
              Tamanhos Padrão
            </span>
            {isStandardOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2">
          <div className="flex flex-wrap gap-2 p-2 bg-muted/30 rounded-lg">
            {PREDEFINED_SIZES.map((size) => (
              <Button
                key={size}
                type="button"
                variant={value.includes(size) ? "default" : "outline"}
                size="sm"
                onClick={() => value.includes(size) ? removeSize(size) : addSize(size)}
                className="h-8 px-3"
                disabled={!value.includes(size) && value.length >= maxSizes}
              >
                {size}
              </Button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Tamanhos personalizados - Seção colapsável */}
      <Collapsible open={isCustomOpen} onOpenChange={setIsCustomOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-between p-2 h-auto"
            type="button"
          >
            <span className="text-sm font-medium text-muted-foreground">
              Tamanhos Personalizados
            </span>
            {isCustomOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Digite um tamanho..."
              value={customSize}
              onChange={(e) => setCustomSize(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={value.length >= maxSizes}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCustomSizeAdd}
              disabled={!customSize.trim() || value.length >= maxSizes}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {value.length >= maxSizes && (
        <p className="text-xs text-muted-foreground">
          Máximo de {maxSizes} tamanhos atingido
        </p>
      )}
    </div>
  );
}