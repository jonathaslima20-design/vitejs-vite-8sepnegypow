import { useState, useEffect } from 'react';
import { Plus, X, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ColorSelectorProps {
  value: string[];
  onChange: (colors: string[]) => void;
  maxColors?: number;
}

interface SavedColor {
  id: string;
  name: string;
  hex_value: string;
}

export function ColorSelector({ value = [], onChange, maxColors = 10 }: ColorSelectorProps) {
  const [savedColors, setSavedColors] = useState<SavedColor[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#000000');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  // Load saved colors from database
  useEffect(() => {
    if (user?.id) {
      loadSavedColors();
    }
  }, [user?.id]);

  const loadSavedColors = async () => {
    try {
      const { data, error } = await supabase
        .from('user_colors')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setSavedColors(data || []);
    } catch (error) {
      console.error('Error loading saved colors:', error);
    }
  };

  const handleCreateColor = async () => {
    if (!newColorName.trim()) {
      toast.error('Digite um nome para a cor');
      return;
    }

    // Check if color name already exists
    const nameExists = savedColors.some(color => 
      color.name.toLowerCase() === newColorName.trim().toLowerCase()
    );

    if (nameExists) {
      toast.error('Já existe uma cor com este nome');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('user_colors')
        .insert({
          user_id: user?.id,
          name: newColorName.trim(),
          hex_value: newColorHex
        })
        .select()
        .single();

      if (error) throw error;

      setSavedColors(prev => [...prev, data]);
      setNewColorName('');
      setNewColorHex('#000000');
      setShowCreateDialog(false);
      toast.success('Cor criada com sucesso');
    } catch (error) {
      console.error('Error creating color:', error);
      toast.error('Erro ao criar cor');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteColor = async (colorId: string) => {
    try {
      const { error } = await supabase
        .from('user_colors')
        .delete()
        .eq('id', colorId)
        .eq('user_id', user?.id);

      if (error) throw error;

      setSavedColors(prev => prev.filter(color => color.id !== colorId));
      
      // Remove from selected colors if it was selected
      const colorToRemove = savedColors.find(c => c.id === colorId);
      if (colorToRemove && value.includes(colorToRemove.name)) {
        onChange(value.filter(c => c !== colorToRemove.name));
      }

      toast.success('Cor removida com sucesso');
    } catch (error) {
      console.error('Error deleting color:', error);
      toast.error('Erro ao remover cor');
    }
  };

  const toggleColor = (colorName: string) => {
    if (value.includes(colorName)) {
      onChange(value.filter(c => c !== colorName));
    } else {
      if (value.length >= maxColors) {
        toast.error(`Máximo de ${maxColors} cores permitido`);
        return;
      }
      onChange([...value, colorName]);
    }
  };

  const removeSelectedColor = (colorName: string) => {
    onChange(value.filter(c => c !== colorName));
  };

  const handleSelectColor = (color: SavedColor) => {
    toggleColor(color.name);
  };

  const handleRemoveColor = (color: SavedColor) => {
    handleDeleteColor(color.id);
  };

  const getColorValue = (color: SavedColor) => {
    return color.hex_value;
  };

  return (
    <div className="space-y-4">
      {/* Selected Colors Display */}
      {value.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Cores selecionadas:</Label>
          <div className="flex flex-wrap gap-2">
            {value.map((colorName) => {
              const savedColor = savedColors.find(c => c.name === colorName);
              return (
                <Badge
                  key={colorName}
                  variant="outline"
                  className="flex items-center gap-2 px-3 py-1"
                >
                  <div
                    className="w-3 h-3 rounded-full border border-gray-300"
                    style={{ backgroundColor: savedColor?.hex_value || '#000000' }}
                  />
                  <span>{colorName}</span>
                  <button
                    type="button"
                    onClick={() => removeSelectedColor(colorName)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Cores salvas - Seção colapsável */}
      {savedColors.length > 0 && (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-between p-2 h-auto"
              type="button"
            >
              <span className="text-sm font-medium text-muted-foreground">
                Cores Disponíveis ({savedColors.length})
              </span>
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2">
            <div className="flex flex-wrap gap-0.5 p-2 bg-muted/30 rounded-lg">
              {savedColors.map((color) => (
                <TooltipProvider key={color.id}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="relative group">
                        <button
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          className={`w-8 h-8 rounded-full border-2 transition-all duration-200 hover:scale-110 ${
                            value.includes(color.name)
                              ? 'border-primary shadow-md'
                              : 'border-gray-300 hover:border-primary/50'
                          }`}
                          style={{ backgroundColor: getColorValue(color) }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveColor(color)}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-all hover:scale-110 shadow-sm flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Selecionar cor: {color.name}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Create New Color Button */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={savedColors.length >= 50} // Reasonable limit
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Nova Cor
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Nova Cor</DialogTitle>
            <DialogDescription>
              Escolha uma cor e digite um nome para ela. Esta cor ficará salva para uso em futuros produtos.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="color-name">Nome da Cor</Label>
              <Input
                id="color-name"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                placeholder="Ex: Azul Marinho, Verde Limão, Rosa Claro..."
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color-picker">Cor</Label>
              <div className="flex items-center gap-3">
                <input
                  id="color-picker"
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="w-16 h-16 rounded-lg border border-input cursor-pointer"
                />
                <div className="flex-1">
                  <Input
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    placeholder="#000000"
                    pattern="^#[0-9A-Fa-f]{6}$"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Código hexadecimal da cor
                  </p>
                </div>
              </div>
            </div>

            {/* Preview */}
            {newColorName.trim() && (
              <div className="space-y-2">
                <Label>Preview:</Label>
                <div className="flex items-center gap-2 p-2 border rounded-lg">
                  <div
                    className="w-6 h-6 rounded-full border border-gray-300"
                    style={{ backgroundColor: newColorHex }}
                  />
                  <span className="text-sm">{newColorName.trim()}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setNewColorName('');
                setNewColorHex('#000000');
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleCreateColor}
              disabled={!newColorName.trim() || loading}
            >
              {loading ? 'Criando...' : 'Criar Cor'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Info text */}
      <p className="text-xs text-muted-foreground">
        {value.length}/{maxColors} cores selecionadas. 
        {savedColors.length === 0 
          ? ' Crie suas primeiras cores clicando no botão acima.'
          : ' Digite o nome das cores disponíveis. As cores cadastradas ficam salvas para próximos produtos.'
        }
      </p>
    </div>
  );
}