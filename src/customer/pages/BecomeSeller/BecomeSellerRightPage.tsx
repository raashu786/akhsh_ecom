const BecomeSellerRightPage = () => {
  return (
    <>
      <section className="hidden md:col-span-1 md:flex lg:col-span-2 justify-center items-center bg-white overflow-hidden">
        
        <div className="lg:w-[85%] px-5 space-y-10 relative">
          <div className="text-center mb-12" style={{ animation: 'fadeUp 0.6s ease-out forwards' }}>
            <div className="inline-block mb-4">
              <div 
                className="px-4 py-2 bg-gradient-to-r from-teal-500/10 to-emerald-500/10 rounded-0 border border-teal-100 inline-flex items-center space-x-2"
                style={{
                  animation: 'glow 2s ease-in-out infinite',
                }}
              >
                <div className="w-2 h-2 bg-teal-500 rounded-0 animate-pulse"></div>
                <span className="text-sm font-medium text-teal-700">REAL-TIME NETWORK</span>
              </div>
            </div>
            
            <h1 className="text-3xl lg:text-5xl font-bold mb-4">
              <span 
                className="bg-gradient-to-r from-gray-900 via-teal-700 to-emerald-600 bg-clip-text text-transparent bg-[length:200%_auto]"
                style={{
                  animation: 'gradientFlow 3s ease infinite',
                }}
              >
                Join the Marketplace Revolution
              </span>
            </h1>
            
            <p 
              className="text-md text-gray-600 mb-6"
              style={{ 
                animation: 'slideUp 0.4s ease-out forwards',
                animationDelay: '0.1s' 
              }}
            >
              Connect Your Shop to Our <span className="font-semibold text-teal-600">Fast Delivery Network</span>
            </p>
            
            <p 
              className="text-md text-gray-500 max-w-xl mx-auto"
              style={{ 
                animation: 'slideUp 0.4s ease-out forwards',
                animationDelay: '0.2s' 
              }}
            >
              Customer connect directly to local shops • Products delivered in minutes • 
              <span className="font-semibold text-emerald-600">India first fast delivery network</span>
            </p>
          </div>
          
          {/* Main Network Visualization - SOLAR SYSTEM */}
          <div className="relative h-[500px] w-full rounded-0 border border-gray-200 bg-white shadow-lg overflow-hidden flex items-center justify-center">
            
            {/* CENTRAL HUB - The SUN */}
            <div className="absolute z-50">
              <div className="relative">
                {/* Sun Core */}
                <div 
                  className="relative w-28 h-28 bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 rounded-full flex items-center justify-center shadow-2xl"
                  style={{
                    animation: 'sunGlow 3s ease-in-out infinite',
                  }}
                >
                  <div className="w-20 h-20 bg-white/95 rounded-full flex items-center justify-center shadow-inner">
                    <span className="text-gray-900 font-bold text-xl">HUB</span>
                  </div>
                  
                  {/* Sun Rays */}
                  <div className="absolute -inset-8 border-8 border-yellow-300/30 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
            
            {/* ORBIT CONTAINER - Everything orbits around this point */}
            <div className="absolute w-full h-full">
              
              {/* Orbit Paths */}
              {[120, 180, 240].map((radius, idx) => (
                <div 
                  key={idx}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-gray-200/20 rounded-full"
                  style={{
                    width: `${radius * 2}px`,
                    height: `${radius * 2}px`,
                    marginLeft: `-${radius}px`,
                    marginTop: `-${radius}px`,
                  }}
                ></div>
              ))}
              
              {/* SHOPS - Planets orbiting the HUB */}
              {[
                // Inner Orbit (close to hub)
                { id: 1, name: 'Sadar Bazar', orbitRadius: 120, orbitSpeed: 30, color: 'bg-teal-500', users: 2 },
                { id: 2, name: 'Paharganj', orbitRadius: 120, orbitSpeed: 35, color: 'bg-emerald-500', users: 1 },
                { id: 3, name: 'Pahari Dhiraj', orbitRadius: 120, orbitSpeed: 40, color: 'bg-blue-500', users: 3 },
                
                // Middle Orbit
                { id: 4, name: 'Rohini', orbitRadius: 180, orbitSpeed: 50, color: 'bg-purple-500', users: 2 },
                { id: 5, name: 'Pitampura', orbitRadius: 180, orbitSpeed: 45, color: 'bg-amber-500', users: 1 },
                { id: 6, name: 'Ashok Vihar', orbitRadius: 180, orbitSpeed: 55, color: 'bg-cyan-500', users: 2 },
                
                // Outer Orbit
                { id: 7, name: 'Shaheen Bagh', orbitRadius: 240, orbitSpeed: 70, color: 'bg-lime-500', users: 3 },
                { id: 8, name: 'Okhla', orbitRadius: 240, orbitSpeed: 65, color: 'bg-pink-500', users: 1 },
                { id: 9, name: 'Najafgarh', orbitRadius: 240, orbitSpeed: 75, color: 'bg-indigo-500', users: 2 },
              ].map((shop, index) => {
                const angle = (index * 40) % 360;
                
                return (
                  <div key={shop.id} className="absolute top-1/2 left-1/2">
                    {/* Shop Planet Container */}
                    <div 
                      className="absolute"
                      style={{
                        transformOrigin: 'center',
                        animation: `orbitHub ${shop.orbitSpeed}s linear infinite`,
                        animationDelay: `${index * 0.5}s`,
                        '--orbit-radius': `${shop.orbitRadius}px`,
                        '--start-angle': `${angle}deg`,
                      } as React.CSSProperties}
                    >
                      {/* Shop Planet */}
                      <div 
                        className={`absolute w-5 h-5 ${shop.color} rounded-full flex items-center justify-center shadow-lg border-2 border-white`}
                        style={{
                          transform: 'translate(-50%, -50%)',
                          left: '50%',
                          top: '50%',
                        }}
                      >
                        <div className="w-2 h-2 bg-white/90 rounded-full"></div>
                        
                        {/* Shop's Mini-Orbit for Users */}
                        <div 
                          className="absolute border border-gray-100/30 rounded-full"
                          style={{
                            width: '35px',
                            height: '35px',
                            left: '50%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            animation: 'spin 10s linear infinite',
                            animationDirection: index % 2 === 0 ? 'normal' : 'reverse',
                          }}
                        ></div>
                        
                        {/* Shop Label */}
                        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                          <span className="text-xs font-semibold text-gray-800 bg-white/90 px-2 py-1 rounded-md shadow-sm">
                            {shop.name}
                          </span>
                        </div>
                        
                        {/* USERS orbiting this shop */}
                        {Array.from({ length: shop.users }).map((_, userIndex) => {
                          const userAngle = (userIndex * (360 / shop.users));
                          return (
                            <div 
                              key={userIndex}
                              className="absolute"
                              style={{
                                left: '50%',
                                top: '50%',
                                transformOrigin: 'center',
                                animation: `orbitShop ${8 + userIndex * 2}s linear infinite`,
                                animationDelay: `${userIndex * 0.3}s`,
                                '--user-radius': '17px',
                                '--user-angle': `${userAngle}deg`,
                              } as React.CSSProperties}
                            >
                              {/* User Dot */}
                              <div 
                                className="absolute w-4 h-4 bg-gradient-to-br from-gray-800 to-gray-600 rounded-0 flex items-center justify-center shadow-md"
                                style={{
                                  transform: 'translate(-50%, -50%)',
                                }}
                              >
                                <div className="w-2 h-2 bg-white rounded-0"></div>
                                
                                {/* Connection line to shop */}
                                <div 
                                  className="absolute h-0.5 bg-gray-300/50"
                                  style={{
                                    width: '17px',
                                    left: '0',
                                    top: '50%',
                                    transformOrigin: 'left center',
                                    transform: 'translateY(-50%)',
                                  }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                        
                        {/* Delivery Line from Shop to Hub */}
                        <div 
                          className="absolute h-0.5 bg-gradient-to-r from-teal-200/30 to-emerald-200/30 -z-10"
                          style={{
                            width: `${shop.orbitRadius}px`,
                            left: '50%',
                            top: '50%',
                            transformOrigin: 'left center',
                            transform: `translateY(-50%)`,
                            animation: 'pulseLine 2s ease-in-out infinite',
                            animationDelay: `${index * 0.2}s`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Active Delivery Beams */}
              {[0, 120, 240].map((angle, idx) => (
                <div
                  key={idx}
                  className="absolute top-1/2 left-1/2 w-0.5 h-32 bg-gradient-to-t from-teal-400/20 via-teal-300/30 to-transparent"
                  style={{
                    transformOrigin: 'bottom center',
                    animation: 'beamOut 4s linear infinite',
                    animationDelay: `${idx * 1}s`,
                    transform: `rotate(${angle}deg)`,
                  }}
                ></div>
              ))}
              
            </div>
            
            {/* Stats Indicators */}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-0 p-4 shadow-lg z-50">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-0 animate-pulse"></div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Fast Delivery</p>
                  <p className="text-xs text-gray-500">1-3 minutes</p>
                </div>
              </div>
            </div>
            
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-0 p-4 shadow-lg z-50">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-0 animate-pulse"></div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Active Orders</p>
                  <p className="text-xs text-gray-500">Real-time tracking</p>
                </div>
              </div>
            </div>
            
            {/* Network Status Indicator */}
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-0 p-3 shadow-lg z-50">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="absolute -inset-1 border-2 border-green-500/30 rounded-0 animate-ping"></div>
                </div>
                <span className="text-sm font-medium text-gray-700">LIVE</span>
              </div>
            </div>
            
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-0 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
              <p className="text-2xl font-bold text-gray-900">1-3 min</p>
              <p className="text-sm text-gray-600 mt-1">Avg. Delivery</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-0 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
              <p className="text-2xl font-bold text-gray-900">24/7</p>
              <p className="text-sm text-gray-600 mt-1">Network Active</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-0 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
              <p className="text-2xl font-bold text-gray-900">Direct</p>
              <p className="text-sm text-gray-600 mt-1">Shop Connection</p>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-8 py-6 border-t border-gray-100">
            <div className="flex flex-col items-center">
              <div className="w-5 h-5 bg-gradient-to-br from-yellow-300 to-orange-500 rounded-full mb-2 shadow-md"></div>
              <span className="text-sm text-gray-700 font-medium">Central Hub</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-4 h-4 bg-teal-500 rounded-full mb-2 shadow-md"></div>
              <span className="text-sm text-gray-700 font-medium">Local Shops</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-gray-800 rounded-full mb-2 shadow-md"></div>
              <span className="text-sm text-gray-700 font-medium">Active Users</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-0.5 bg-gradient-to-r from-teal-300 to-emerald-300 mb-2"></div>
              <span className="text-sm text-gray-700 font-medium">Delivery Routes</span>
            </div>
          </div>
        </div>
        
        {/* Animation Styles */}
        <style dangerouslySetInnerHTML={{
          __html: `
            /* MAIN ORBIT around HUB */
            @keyframes orbitHub {
              0% {
                transform: rotate(var(--start-angle, 0deg)) 
                          translateX(var(--orbit-radius, 120px)) 
                          rotate(calc(-1 * var(--start-angle, 0deg)));
              }
              100% {
                transform: rotate(calc(var(--start-angle, 0deg) + 360deg)) 
                          translateX(var(--orbit-radius, 120px)) 
                          rotate(calc(-1 * var(--start-angle, 0deg) - 360deg));
              }
            }
            
            /* User orbit around shop */
            @keyframes orbitShop {
              0% {
                transform: rotate(var(--user-angle, 0deg)) 
                          translateX(var(--user-radius, 17px)) 
                          rotate(calc(-1 * var(--user-angle, 0deg)));
              }
              100% {
                transform: rotate(calc(var(--user-angle, 0deg) + 360deg)) 
                          translateX(var(--user-radius, 17px)) 
                          rotate(calc(-1 * var(--user-angle, 0deg) - 360deg));
              }
            }
            
            /* Sun glow effect */
            @keyframes sunGlow {
              0%, 100% { 
                box-shadow: 
                  0 0 30px rgba(251, 191, 36, 0.4),
                  0 0 60px rgba(251, 191, 36, 0.2),
                  0 0 90px rgba(251, 191, 36, 0.1);
              }
              50% { 
                box-shadow: 
                  0 0 50px rgba(251, 191, 36, 0.6),
                  0 0 100px rgba(251, 191, 36, 0.3),
                  0 0 150px rgba(251, 191, 36, 0.15);
              }
            }
            
            /* Orbit path rotation */
            @keyframes spin {
              from { transform: translate(-50%, -50%) rotate(0deg); }
              to { transform: translate(-50%, -50%) rotate(360deg); }
            }
            
            /* Pulsing connection lines */
            @keyframes pulseLine {
              0%, 100% { 
                opacity: 0.2;
                transform: translateY(-50%) scaleX(0.9);
              }
              50% { 
                opacity: 0.6;
                transform: translateY(-50%) scaleX(1.1);
              }
            }
            
            /* Beam animation from hub */
            @keyframes beamOut {
              0% { 
                transform: rotate(var(--angle)) translateY(0) scaleY(0); 
                opacity: 0; 
              }
              10% { opacity: 0.5; }
              50% { opacity: 0.8; }
              90% { opacity: 0.3; }
              100% { 
                transform: rotate(var(--angle)) translateY(-120px) scaleY(1); 
                opacity: 0; 
              }
            }
            
            /* Other animations */
            @keyframes gradientFlow {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
            
            @keyframes glow {
              0%, 100% { 
                box-shadow: 0 0 15px rgba(20, 184, 166, 0.15); 
              }
              50% { 
                box-shadow: 0 0 30px rgba(20, 184, 166, 0.3); 
              }
            }
            
            @keyframes fadeUp {
              from { 
                opacity: 0; 
                transform: translateY(20px); 
              }
              to { 
                opacity: 1; 
                transform: translateY(0); 
              }
            }
            
            @keyframes slideUp {
              from { 
                opacity: 0; 
                transform: translateY(10px); 
              }
              to { 
                opacity: 1; 
                transform: translateY(0); 
              }
            }
            
            /* General rotation */
            .rotate-slow {
              animation: spin 20s linear infinite;
            }
            
            .rotate-medium {
              animation: spin 15s linear infinite;
            }
            
            .rotate-fast {
              animation: spin 10s linear infinite;
            }
          `
        }} />
      </section>
    </>
  );
};

export default BecomeSellerRightPage;