import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface MarketData {
  crypto: {
    [key: string]: {
      usd: number;
      usd_24h_change: number;
    };
  };
  traditional: {
    [key: string]: {
      usd: number;
      usd_24h_change: number;
    };
  };
  timestamp: string;
}

interface Asset {
  name: string;
  symbol: string;
  price: number;
  change: number;
}

const MarketTicker = () => {
  const [prices, setPrices] = useState<MarketData | null>(null);
  const [hoveredAsset, setHoveredAsset] = useState<Asset | null>(null);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });

  const fetchPrices = async () => {
    try {
      const data = await api.getMarketPrices();
      setPrices(data);
    } catch (err) {
      console.error('Failed to fetch prices:', err);
    }
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!prices) {
    return null;
  }

  // Combine all assets
  const baseAssets = [
    { name: 'Bitcoin', symbol: 'BTC', price: prices.crypto.bitcoin.usd, change: prices.crypto.bitcoin.usd_24h_change },
    { name: 'Ethereum', symbol: 'ETH', price: prices.crypto.ethereum.usd, change: prices.crypto.ethereum.usd_24h_change },
    { name: 'Solana', symbol: 'SOL', price: prices.crypto.solana.usd, change: prices.crypto.solana.usd_24h_change },
    { name: 'Binance Coin', symbol: 'BNB', price: prices.crypto.binancecoin.usd, change: prices.crypto.binancecoin.usd_24h_change },
    { name: 'Ripple', symbol: 'XRP', price: prices.crypto.ripple.usd, change: prices.crypto.ripple.usd_24h_change },
    { name: 'Dogecoin', symbol: 'DOGE', price: 0.0914, change: -6.31 },
    { name: 'Cardano', symbol: 'ADA', price: 0.2576, change: -6.11 },
    { name: 'Avalanche', symbol: 'AVAX', price: 9.2500, change: -3.73 },
  ];

  // Duplicate for seamless scrolling
  const allAssets = [...baseAssets, ...baseAssets];

  // Generate chart data
  const generateChartData = (basePrice: number, change: number) => {
    const data = [];
    let current = basePrice * 0.95;
    for (let i = 0; i < 24; i++) {
      current += (Math.random() - 0.45) * (basePrice * 0.01);
      data.push({ value: parseFloat(current.toFixed(2)) });
    }
    return data;
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>, asset: Asset) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const popupWidth = 288; // w-72 = 288px
    
    // Position below the ticker, centered on the hovered element
    let left = rect.left + rect.width / 2 - popupWidth / 2;
    
    // Keep popup within viewport bounds
    if (left < 10) left = 10;
    if (left + popupWidth > window.innerWidth - 10) left = window.innerWidth - popupWidth - 10;
    
    setPopupPos({
      top: rect.bottom + 10,
      left: left,
    });
    setHoveredAsset(asset);
  };

  return (
    <div className="relative bg-black border-t border-gray-800 overflow-hidden">
      {/* Hover Popup */}
      {hoveredAsset && (
        <div 
          className="fixed z-50 w-72 bg-gray-900 border border-gray-700 rounded-lg p-4 shadow-2xl"
          style={{
            top: `${popupPos.top}px`,
            left: `${popupPos.left}px`,
          }}
        >
          {/* Name */}
          <h3 className="text-white text-xl font-bold">{hoveredAsset.name}</h3>
          <p className="text-gray-400 text-sm mb-3">{hoveredAsset.symbol}/USD</p>

          {/* Price and Change */}
          <div className="flex justify-between items-baseline mb-4">
            <span className="text-white text-2xl font-bold">${hoveredAsset.price.toFixed(2)}</span>
            <span className={`text-base font-semibold ${hoveredAsset.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {hoveredAsset.change >= 0 ? '+' : ''}{hoveredAsset.change.toFixed(2)}%
            </span>
          </div>

          {/* Chart */}
          <div className="bg-gray-800 rounded h-24 mb-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={generateChartData(hoveredAsset.price, hoveredAsset.change)}>
                <Line 
                  type="linear" 
                  dataKey="value" 
                  stroke={hoveredAsset.change >= 0 ? '#10b981' : '#ef4444'} 
                  dot={false} 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Low / High */}
          <div className="grid grid-cols-2 gap-2 text-sm border-t border-gray-700 pt-3">
            <div>
              <p className="text-gray-400 text-xs">24h Low</p>
              <p className="text-white font-semibold">${(hoveredAsset.price * 0.97).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">24h High</p>
              <p className="text-white font-semibold">${(hoveredAsset.price * 1.03).toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Scrolling Ticker Bar */}
      <div className="relative flex overflow-hidden">
        <div className="flex animate-scroll-infinite">
          {allAssets.map((asset, idx) => (
            <div
              key={idx}
              onMouseEnter={(e) => handleMouseEnter(e, asset)}
              onMouseLeave={() => setHoveredAsset(null)}
              className="flex items-center gap-4 px-6 py-4 border-r border-gray-700 hover:bg-gray-800/50 transition cursor-pointer whitespace-nowrap flex-shrink-0 hover:pause"
            >
              {/* Change % (left) */}
              <span className={`text-sm font-bold w-12 text-right ${asset.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {asset.change >= 0 ? '+' : ''}{asset.change.toFixed(2)}%
              </span>

              {/* Symbol */}
              <span className="text-white font-bold text-sm w-12 text-center">
                {asset.symbol}
              </span>

              {/* Price */}
              <span className="text-white font-semibold text-sm w-24">
                ${asset.price.toFixed(asset.price > 100 ? 0 : asset.price > 1 ? 2 : 4)}
              </span>

              {/* Change % (right) */}
              <span className={`text-sm font-bold w-12 text-right ${asset.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {asset.change >= 0 ? '+' : ''}{asset.change.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scroll-infinite {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .animate-scroll-infinite {
          animation: scroll-infinite 80s linear infinite;
        }
        
        .animate-scroll-infinite:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default MarketTicker;
