import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'pages/home_page.dart';
import 'pages/login_page.dart';
import 'providers/menu_provider.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  bool firebaseReady = false;
  try {
    await Firebase.initializeApp();
    firebaseReady = true;
  } catch (_) {
    // Fallback when running on Web without Web FirebaseOptions
    firebaseReady = false;
  }
  runApp(MahjongHouseApp(firebaseReady: firebaseReady));
}

class MahjongHouseApp extends StatelessWidget {
  final Widget? homeOverride;
  final bool firebaseReady;

  const MahjongHouseApp({
    super.key,
    this.homeOverride,
    this.firebaseReady = true,
  });

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => MenuProvider()),
      ],
      child: Consumer<MenuProvider>(
        builder: (context, provider, _) {
          return MaterialApp(
            title: 'Warkop Mahjong House',
            debugShowCheckedModeBanner: false,
            themeMode: provider.isDarkMode ? ThemeMode.dark : ThemeMode.light,
            theme: ThemeData(
              colorScheme: ColorScheme.fromSeed(
                seedColor: const Color(0xFF1B4332),
              ),
              scaffoldBackgroundColor: const Color(0xFFF4F1EA),
              fontFamily: GoogleFonts.plusJakartaSans().fontFamily,
              useMaterial3: true,
            ),
            darkTheme: ThemeData(
              colorScheme: ColorScheme.fromSeed(
                seedColor: const Color(0xFF1B4332),
                brightness: Brightness.dark,
              ),
              fontFamily: GoogleFonts.plusJakartaSans().fontFamily,
              useMaterial3: true,
            ),
            home: homeOverride ??
                (firebaseReady ? const AuthGate() : const HomePage()),
          );
        },
      ),
    );
  }
}

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        if (snapshot.hasData) {
          return const HomePage();
        }
        return const LoginPage();
      },
    );
  }
}
