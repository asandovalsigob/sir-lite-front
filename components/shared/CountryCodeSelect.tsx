'use client';

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';

export const countryCodes = [
  { code: '+52', country: 'México', flag: '🇲🇽' },
  { code: '+1', country: 'Estados Unidos', flag: '🇺🇸' },
  { code: '+1', country: 'Canadá', flag: '🇨🇦' },
  { code: '+34', country: 'España', flag: '🇪🇸' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+56', country: 'Chile', flag: '🇨🇱' },
  { code: '+57', country: 'Colombia', flag: '🇨🇴' },
  { code: '+51', country: 'Perú', flag: '🇵🇪' },
  { code: '+55', country: 'Brasil', flag: '🇧🇷' },
  { code: '+49', country: 'Alemania', flag: '🇩🇪' },
  { code: '+33', country: 'Francia', flag: '🇫🇷' },
  { code: '+39', country: 'Italia', flag: '🇮🇹' },
  { code: '+44', country: 'Reino Unido', flag: '🇬🇧' },
  { code: '+81', country: 'Japón', flag: '🇯🇵' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+64', country: 'Nueva Zelanda', flag: '🇳🇿' },
  { code: '+31', country: 'Países Bajos', flag: '🇳🇱' },
  { code: '+41', country: 'Suiza', flag: '🇨🇭' },
  { code: '+46', country: 'Suecia', flag: '🇸🇪' },
  { code: '+47', country: 'Noruega', flag: '🇳🇴' },
  { code: '+45', country: 'Dinamarca', flag: '🇩🇰' },
  { code: '+358', country: 'Finlandia', flag: '🇫🇮' },
  { code: '+32', country: 'Bélgica', flag: '🇧🇪' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+353', country: 'Irlanda', flag: '🇮🇪' },
  { code: '+7', country: 'Rusia', flag: '🇷🇺' },
  { code: '+82', country: 'Corea del Sur', flag: '🇰🇷' },
  { code: '+65', country: 'Singapur', flag: '🇸🇬' },
  { code: '+60', country: 'Malasia', flag: '🇲🇾' },
  { code: '+66', country: 'Tailandia', flag: '🇹🇭' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳' },
  { code: '+63', country: 'Filipinas', flag: '🇵🇭' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+90', country: 'Turquía', flag: '🇹🇷' },
  { code: '+20', country: 'Egipto', flag: '🇪🇬' },
  { code: '+27', country: 'Sudáfrica', flag: '🇿🇦' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+254', country: 'Kenia', flag: '🇰🇪' },
  { code: '+593', country: 'Ecuador', flag: '🇪🇨' },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '+595', country: 'Paraguay', flag: '🇵🇾' },
  { code: '+598', country: 'Uruguay', flag: '🇺🇾' },
  { code: '+591', country: 'Bolivia', flag: '🇧🇴' },
  { code: '+506', country: 'Costa Rica', flag: '🇨🇷' },
  { code: '+507', country: 'Panamá', flag: '🇵🇦' },
  { code: '+502', country: 'Guatemala', flag: '🇬🇹' },
  { code: '+503', country: 'El Salvador', flag: '🇸🇻' },
  { code: '+504', country: 'Honduras', flag: '🇭🇳' },
  { code: '+505', country: 'Nicaragua', flag: '🇳🇮' },
  { code: '+506', country: 'Costa Rica', flag: '🇨🇷' },
].filter((country, index, self) => 

  index === self.findIndex(c => c.code === country.code)
);

interface CountryCodeSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export default function CountryCodeSelect({ 
  value, 
  onValueChange, 
  className = "w-32" 
}: CountryCodeSelectProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCountries = useMemo(() => {
    if (!searchTerm) return countryCodes;
    
    const term = searchTerm.toLowerCase();
    return countryCodes.filter(country => 
      country.country.toLowerCase().includes(term) ||
      country.code.includes(term) ||
      country.flag.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  const selectedCountry = countryCodes.find(country => country.code === value);

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
        <SelectValue>
          {selectedCountry ? (
            <span className="flex items-center">
              <span className="mr-2 text-sm">{selectedCountry.flag}</span>
              <span className="font-medium">{selectedCountry.code}</span>
            </span>
          ) : (
            "Código"
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-80">
       
        <div className="p-2 border-b">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar país..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 h-9"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>

    
        <div className="max-h-60 overflow-y-auto">
          {filteredCountries.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No se encontraron países
            </div>
          ) : (
            filteredCountries.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                <span className="flex items-center">
                  <span className="mr-2 text-sm">{country.flag}</span>
                  <span className="font-medium">{country.code}</span>
                  <span className="ml-2 text-xs text-gray-500 truncate">
                    {country.country}
                  </span>
                </span>
              </SelectItem>
            ))
          )}
        </div>

      
        {searchTerm && (
          <div className="p-2 border-t text-xs text-muted-foreground text-center">
            {filteredCountries.length} de {countryCodes.length} países
          </div>
        )}
      </SelectContent>
    </Select>
  );
}