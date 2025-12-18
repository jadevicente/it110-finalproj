import { motion, AnimatePresence } from 'framer-motion';
import { Rocket } from 'lucide-react';

export default function Preloader({ isLoading }) {
    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
                    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
                >
                    <div className="relative">
                        {/* Flame/Glow Effect */}
                        <motion.div 
                            animate={{ 
                                scale: [1, 1.5, 1],
                                opacity: [0.3, 0.6, 0.3] 
                            }}
                            transition={{ repeat: Infinity, duration: 0.5 }}
                            className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-20 bg-blue-500 blur-xl rounded-full"
                        />
                        
                        {/* Rocket Icon (or you can use a small 3D canvas here) */}
                        <motion.div
                            initial={{ y: 0 }}
                            animate={{ y: [0, -20, 0] }}
                            transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
                            exit={{ y: -1000, transition: { duration: 1, ease: "anticipate" } }}
                        >
                            <Rocket className="w-20 h-20 text-white fill-white" />
                        </motion.div>
                    </div>

                    <motion.h2 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mt-8 text-blue-400 font-mono tracking-widest uppercase text-sm"
                    >
                        Preparing for Ignition...
                    </motion.h2>
                </motion.div>
            )}
        </AnimatePresence>
    );
}