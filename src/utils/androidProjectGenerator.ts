import JSZip from 'jszip';

export interface AndroidProjectFile {
  path: string;
  language: string;
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'kotlin',
    description: 'Gradle project settings and repository definitions',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "KabirChauraBloodBank"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'kotlin',
    description: 'Root Gradle build configuration',
    content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    description: 'AndroidX and Kotlin compiler properties',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'kotlin',
    description: 'App module dependencies: Compose, Material 3, Room, Navigation, Coroutines',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.kabirchaura.bloodbank"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.kabirchaura.bloodbank"
        minSdk = 26 // Android 8.0+
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")

    // Room Database (Offline SQLite)
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // DataStore Preferences (Theme + Remember Login)
    implementation("androidx.datastore:datastore-preferences:1.1.1")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    description: 'AndroidManifest with safe WhatsApp package queries and no silent-call permissions',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Android 11+ package visibility for WhatsApp deep-links -->
    <queries>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
        <intent>
            <action android:name="android.intent.action.DIAL" />
            <data android:scheme="tel" />
        </intent>
    </queries>

    <application
        android:allowBackup="false"
        android:icon="@drawable/ic_blood_drop"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_blood_drop"
        android:supportsRtl="true"
        android:theme="@style/Theme.KabirChauraBloodBank">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.KabirChauraBloodBank">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    description: 'App name and base strings',
    content: `<resources>
    <string name="app_name">Kabir Chaura Blood Bank</string>
    <string name="app_subtitle">Blood Bank Management System</string>
    <string name="demo_disclaimer">This application is a student/demo project and is not an official blood-bank service unless authorized by the concerned organization.</string>
    <string name="whatsapp_not_installed">WhatsApp is not installed on this device.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    description: 'Base Material 3 window theme',
    content: `<resources>
    <style name="Theme.KabirChauraBloodBank" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_blood_drop.xml',
    language: 'xml',
    description: 'Clean vector blood-drop launcher icon',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="64"
    android:viewportHeight="64">
    <path
        android:fillColor="#B91C1C"
        android:pathData="M32,5C32,5 11,27.6 11,41.2C11,52.8 20.4,60 32,60C43.6,60 53,52.8 53,41.2C53,27.6 32,5 32,5Z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M28.5,34.5V29.5C28.5,28.67 29.17,28 30,28H34C34.83,28 35.5,28.67 35.5,29.5V34.5H40.5C41.33,34.5 42,35.17 42,36V40C42,40.83 41.33,41.5 40.5,41.5H35.5V46.5C35.5,47.33 34.83,48 34,48H30C29.17,48 28.5,47.33 28.5,46.5V41.5H23.5C22.67,41.5 22,40.83 22,40V36C22,35.17 22.67,34.5 23.5,34.5H28.5Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/data/model/Entities.kt',
    language: 'kotlin',
    description: 'Room Database Entities matching Donor, Donation, BloodStock, BloodRequest, StockTransaction',
    content: `package com.kabirchaura.bloodbank.data.model

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(tableName = "donors")
data class Donor(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val age: Int,
    val gender: String,
    val bloodGroup: String,
    val mobile: String,
    val email: String? = null,
    val address: String,
    val lastDonationDate: String,
    val emergencyContact: String,
    val notes: String,
    val isDemoData: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(
    tableName = "donations",
    foreignKeys = [
        ForeignKey(
            entity = Donor::class,
            parentColumns = ["id"],
            childColumns = ["donorId"],
            onDelete = ForeignKey.SET_NULL
        )
    ],
    indices = [Index("donorId")]
)
data class Donation(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val donorId: Long?,
    val donorName: String,
    val bloodGroup: String,
    val units: Int,
    val donationDate: String,
    val center: String,
    val notes: String
)

@Entity(
    tableName = "blood_stock",
    indices = [Index(value = ["bloodGroup"], unique = true)]
)
data class BloodStock(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val bloodGroup: String,
    val unitsAvailable: Int,
    val totalDonated: Int,
    val totalIssued: Int,
    val lastUpdated: Long = System.currentTimeMillis()
)

@Entity(tableName = "blood_requests")
data class BloodRequest(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val patientName: String,
    val patientAge: Int,
    val bloodGroup: String,
    val unitsRequired: Int,
    val hospital: String,
    val attendantName: String,
    val attendantMobile: String,
    val urgency: String, // Normal, Urgent, Emergency
    val requestDate: String,
    val requiredDate: String,
    val status: String = "Pending", // Pending, Approved, Rejected, Completed
    val notes: String
)

@Entity(tableName = "stock_transactions")
data class StockTransaction(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val bloodGroup: String,
    val type: String, // Donation, Manual Add, Manual Remove, Blood Issue
    val units: Int,
    val referenceId: String,
    val date: Long = System.currentTimeMillis(),
    val notes: String
)
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/data/dao/BloodBankDao.kt',
    language: 'kotlin',
    description: 'Room DAO with Flow observables and atomic @Transaction stock guards',
    content: `package com.kabirchaura.bloodbank.data.dao

import androidx.room.*
import com.kabirchaura.bloodbank.data.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface BloodBankDao {

    // Donors
    @Query("SELECT * FROM donors ORDER BY createdAt DESC")
    fun observeDonors(): Flow<List<Donor>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDonor(donor: Donor): Long

    @Update
    suspend fun updateDonor(donor: Donor)

    @Delete
    suspend fun deleteDonor(donor: Donor)

    // Donations
    @Query("SELECT * FROM donations ORDER BY donationDate DESC")
    fun observeDonations(): Flow<List<Donation>>

    @Query("SELECT * FROM donations WHERE donorId = :donorId ORDER BY donationDate DESC")
    fun observeDonationsForDonor(donorId: Long): Flow<List<Donation>>

    @Insert
    suspend fun insertDonation(donation: Donation): Long

    // Blood Stock
    @Query("SELECT * FROM blood_stock ORDER BY bloodGroup ASC")
    fun observeStock(): Flow<List<BloodStock>>

    @Query("SELECT * FROM blood_stock WHERE bloodGroup = :group LIMIT 1")
    suspend fun getStockByGroup(group: String): BloodStock?

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertStock(stock: BloodStock)

    @Update
    suspend fun updateStock(stock: BloodStock)

    // Blood Requests
    @Query("SELECT * FROM blood_requests ORDER BY requestDate DESC")
    fun observeRequests(): Flow<List<BloodRequest>>

    @Insert
    suspend fun insertRequest(request: BloodRequest): Long

    @Query("UPDATE blood_requests SET status = :status WHERE id = :id")
    suspend fun updateRequestStatus(id: Long, status: String)

    @Delete
    suspend fun deleteRequest(request: BloodRequest)

    // Stock Transactions
    @Query("SELECT * FROM stock_transactions ORDER BY date DESC")
    fun observeTransactions(): Flow<List<StockTransaction>>

    @Insert
    suspend fun insertTransaction(txn: StockTransaction)

    // Atomic Donation -> Stock Increase
    @Transaction
    suspend fun recordDonationAndUpdateStock(donation: Donation): Boolean {
        if (donation.units <= 0) return false
        val stock = getStockByGroup(donation.bloodGroup) ?: return false
        val id = insertDonation(donation)
        updateStock(
            stock.copy(
                unitsAvailable = stock.unitsAvailable + donation.units,
                totalDonated = stock.totalDonated + donation.units,
                lastUpdated = System.currentTimeMillis()
            )
        )
        insertTransaction(
            StockTransaction(
                bloodGroup = donation.bloodGroup,
                type = "Donation",
                units = donation.units,
                referenceId = "DON-$id",
                notes = "Donation from \${donation.donorName}"
            )
        )
        return true
    }

    // Atomic Blood Issue -> Negative Stock Protection
    @Transaction
    suspend fun issueBlood(
        bloodGroup: String,
        units: Int,
        patientName: String,
        hospital: String,
        requestId: Long? = null
    ): Result<Unit> {
        if (units <= 0) return Result.failure(IllegalArgumentException("Units must be > 0"))
        val stock = getStockByGroup(bloodGroup)
            ?: return Result.failure(IllegalStateException("Blood group not found"))
        if (stock.unitsAvailable < units) {
            return Result.failure(IllegalStateException("Insufficient blood stock."))
        }
        updateStock(
            stock.copy(
                unitsAvailable = stock.unitsAvailable - units,
                totalIssued = stock.totalIssued + units,
                lastUpdated = System.currentTimeMillis()
            )
        )
        insertTransaction(
            StockTransaction(
                bloodGroup = bloodGroup,
                type = "Blood Issue",
                units = units,
                referenceId = requestId?.let { "REQ-$it" } ?: "DIRECT",
                notes = "Issued for $patientName at $hospital"
            )
        )
        requestId?.let { updateRequestStatus(it, "Completed") }
        return Result.success(Unit)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/data/db/AppDatabase.kt',
    language: 'kotlin',
    description: 'Singleton RoomDatabase with safe DEMO DATA pre-population including Jitendra Patel',
    content: `package com.kabirchaura.bloodbank.data.db

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.kabirchaura.bloodbank.data.dao.BloodBankDao
import com.kabirchaura.bloodbank.data.model.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [Donor::class, Donation::class, BloodStock::class, BloodRequest::class, StockTransaction::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun bloodBankDao(): BloodBankDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "kabir_chaura_blood_bank.db"
                )
                    .addCallback(SeedCallback(context))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class SeedCallback(private val context: Context) : Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            CoroutineScope(Dispatchers.IO).launch {
                val dao = getDatabase(context).bloodBankDao()
                val groups = listOf(
                    BloodStock(bloodGroup = "A+", unitsAvailable = 14, totalDonated = 28, totalIssued = 14),
                    BloodStock(bloodGroup = "A-", unitsAvailable = 5, totalDonated = 11, totalIssued = 6),
                    BloodStock(bloodGroup = "B+", unitsAvailable = 18, totalDonated = 34, totalIssued = 16),
                    BloodStock(bloodGroup = "B-", unitsAvailable = 2, totalDonated = 9, totalIssued = 7),
                    BloodStock(bloodGroup = "O+", unitsAvailable = 22, totalDonated = 45, totalIssued = 23),
                    BloodStock(bloodGroup = "O-", unitsAvailable = 3, totalDonated = 12, totalIssued = 9),
                    BloodStock(bloodGroup = "AB+", unitsAvailable = 9, totalDonated = 16, totalIssued = 7),
                    BloodStock(bloodGroup = "AB-", unitsAvailable = 0, totalDonated = 4, totalIssued = 4)
                )
                groups.forEach { dao.insertStock(it) }

                // Required DEMO DATA record: Jitendra Patel
                val jitendraId = dao.insertDonor(
                    Donor(
                        name = "Jitendra Patel",
                        age = 21,
                        gender = "Male",
                        bloodGroup = "B+",
                        mobile = "9800000101",
                        address = "Demo Ward 4, Varanasi, UP",
                        lastDonationDate = "2026-12-15",
                        emergencyContact = "9800000901",
                        notes = "DEMO DATA — 3 donations, Eligible status",
                        isDemoData = true
                    )
                )
                listOf("2026-04-12", "2026-08-20", "2026-12-15").forEach { dt ->
                    dao.insertDonation(
                        Donation(
                            donorId = jitendraId,
                            donorName = "Jitendra Patel",
                            bloodGroup = "B+",
                            units = 1,
                            donationDate = dt,
                            center = "Kabir Chaura Blood Bank",
                            notes = "DEMO DATA"
                        )
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/util/IntentHelpers.kt',
    language: 'kotlin',
    description: 'Safe WhatsApp deep-link Intent (all 4 templates) and ACTION_DIAL dialer helper',
    content: `package com.kabirchaura.bloodbank.util

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import com.kabirchaura.bloodbank.R

object IntentHelpers {

    fun openDialer(context: Context, mobile: String) {
        val clean = mobile.filter { it.isDigit() }.takeLast(10)
        val intent = Intent(Intent.ACTION_DIAL).apply {
            data = Uri.parse("tel:+91$clean")
        }
        context.startActivity(intent)
    }

    fun openWhatsApp(context: Context, mobile: String, message: String) {
        val clean = mobile.filter { it.isDigit() }.takeLast(10)
        val uri = Uri.parse("https://wa.me/91$clean?text=\${Uri.encode(message)}")
        val intent = Intent(Intent.ACTION_VIEW, uri)
        try {
            context.startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(
                context,
                context.getString(R.string.whatsapp_not_installed),
                Toast.LENGTH_LONG
            ).show()
        }
    }

    fun donorRegistrationTemplate(donorName: String, bloodGroup: String): String =
        """
        Hello $donorName,

        Your donor registration has been successfully recorded in the Kabir Chaura Blood Bank Management System.

        Blood Group: $bloodGroup

        Thank you for supporting blood donation.
        """.trimIndent()

    fun donationReminderTemplate(donorName: String, lastDonationDate: String): String =
        """
        Hello $donorName,

        This is a reminder regarding your blood donation record.

        Last Donation Date:
        $lastDonationDate

        Please contact the blood bank for further information.

        Thank you.
        """.trimIndent()

    fun bloodRequestTemplate(
        attendantName: String,
        patientName: String,
        bloodGroup: String,
        units: Int,
        hospital: String,
        urgency: String,
        status: String
    ): String =
        """
        Hello $attendantName,

        Blood request details:

        Patient:
        $patientName

        Blood Group:
        $bloodGroup

        Required Units:
        $units

        Hospital:
        $hospital

        Urgency:
        $urgency

        Request Status:
        $status

        Please contact the blood bank for confirmation.
        """.trimIndent()

    fun emergencyRequestTemplate(
        patientName: String,
        bloodGroup: String,
        units: Int,
        hospital: String
    ): String =
        """
        EMERGENCY BLOOD REQUEST

        Patient:
        $patientName

        Blood Group:
        $bloodGroup

        Required Units:
        $units

        Hospital:
        $hospital

        Please contact the blood bank immediately for confirmation.
        """.trimIndent()
}
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/util/SecurityUtil.kt',
    language: 'kotlin',
    description: 'Salted SHA-256 demo credential verification',
    content: `package com.kabirchaura.bloodbank.util

import java.security.MessageDigest

object SecurityUtil {
    private const val DEMO_SALT = "kcbb-v1-local-demo-salt"

    // Demo credentials: admin / admin123 — change before real deployment.
    fun verifyDemoAdmin(username: String, password: String): Boolean {
        if (username.trim().lowercase() != "admin") return false
        val actual = sha256("$DEMO_SALT:$password")
        val expected = sha256("$DEMO_SALT:admin123")
        return MessageDigest.isEqual(actual.toByteArray(), expected.toByteArray())
    }

    private fun sha256(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray())
        return bytes.joinToString("") { "%02x".format(it) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/ui/theme/Theme.kt',
    language: 'kotlin',
    description: 'Material 3 Red / White / Dark Red / Light Grey color theme with Dark Mode support',
    content: `package com.kabirchaura.bloodbank.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val CrimsonPrimary = Color(0xFFB91C1C)
val CrimsonDark = Color(0xFF7F1D1D)
val ClinicalSurface = Color(0xFFF6F7F9)

private val LightColors = lightColorScheme(
    primary = CrimsonPrimary,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFEE2E2),
    onPrimaryContainer = CrimsonDark,
    background = ClinicalSurface,
    onBackground = Color(0xFF0F172A),
    surface = Color.White,
    onSurface = Color(0xFF0F172A)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFEF4444),
    onPrimary = Color.White,
    primaryContainer = Color(0xFF450A0A),
    onPrimaryContainer = Color(0xFFFECACA),
    background = Color(0xFF0B0E14),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF141820),
    onSurface = Color(0xFFF1F5F9)
)

@Composable
fun KabirChauraTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/kabirchaura/bloodbank/MainActivity.kt',
    language: 'kotlin',
    description: 'MainActivity entry point hosting Compose UI, Splash, Login, and BottomNav Dashboard',
    content: `package com.kabirchaura.bloodbank

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.kabirchaura.bloodbank.data.db.AppDatabase
import com.kabirchaura.bloodbank.ui.theme.KabirChauraTheme
import com.kabirchaura.bloodbank.util.SecurityUtil
import kotlinx.coroutines.delay

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val database = AppDatabase.getDatabase(this)
        setContent {
            KabirChauraTheme {
                var stage by remember { mutableStateOf("splash") }
                var selectedTab by remember { mutableIntStateOf(0) }
                val stock by database.bloodBankDao().observeStock().collectAsState(initial = emptyList())
                val donors by database.bloodBankDao().observeDonors().collectAsState(initial = emptyList())
                val requests by database.bloodBankDao().observeRequests().collectAsState(initial = emptyList())

                when (stage) {
                    "splash" -> {
                        LaunchedEffect(Unit) {
                            delay(1800)
                            stage = "login"
                        }
                        Surface(Modifier.fillMaxSize()) {
                            Column(
                                Modifier.fillMaxSize().padding(24.dp),
                                verticalArrangement = Arrangement.Center,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text("Kabir Chaura Blood Bank", style = MaterialTheme.typography.headlineMedium)
                                Spacer(Modifier.height(8.dp))
                                Text("Blood Bank Management System", style = MaterialTheme.typography.bodyMedium)
                            }
                        }
                    }

                    "login" -> {
                        var user by remember { mutableStateOf("admin") }
                        var pass by remember { mutableStateOf("") }
                        var err by remember { mutableStateOf("") }
                        Surface(Modifier.fillMaxSize()) {
                            Column(
                                Modifier.fillMaxSize().padding(24.dp),
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text("Admin Login", style = MaterialTheme.typography.headlineSmall)
                                Spacer(Modifier.height(12.dp))
                                OutlinedTextField(value = user, onValueChange = { user = it }, label = { Text("Username") }, modifier = Modifier.fillMaxWidth())
                                Spacer(Modifier.height(8.dp))
                                OutlinedTextField(value = pass, onValueChange = { pass = it }, label = { Text("Password") }, modifier = Modifier.fillMaxWidth())
                                if (err.isNotEmpty()) {
                                    Text(err, color = MaterialTheme.colorScheme.error, modifier = Modifier.padding(top = 8.dp))
                                }
                                Spacer(Modifier.height(16.dp))
                                Button(
                                    onClick = {
                                        if (SecurityUtil.verifyDemoAdmin(user, pass)) stage = "app"
                                        else err = "Invalid credentials. Use admin / admin123."
                                    },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text("Login")
                                }
                                Spacer(Modifier.height(8.dp))
                                Text("Demo credentials – change before real deployment.", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }

                    else -> {
                        Scaffold(
                            bottomBar = {
                                NavigationBar {
                                    val tabs = listOf(
                                        "Dashboard" to Icons.Default.Dashboard,
                                        "Donors" to Icons.Default.People,
                                        "Stock" to Icons.Default.Bloodtype,
                                        "Requests" to Icons.Default.Assignment,
                                        "More" to Icons.Default.MoreHoriz
                                    )
                                    tabs.forEachIndexed { idx, (label, icon) ->
                                        NavigationBarItem(
                                            selected = selectedTab == idx,
                                            onClick = { selectedTab = idx },
                                            icon = { Icon(icon, contentDescription = label) },
                                            label = { Text(label) }
                                        )
                                    }
                                }
                            }
                        ) { padding ->
                            Column(Modifier.padding(padding).padding(16.dp)) {
                                Text("Kabir Chaura Blood Bank", style = MaterialTheme.typography.titleLarge)
                                Spacer(Modifier.height(12.dp))
                                Text("Donors: \${donors.size} | Units: \${stock.sumOf { it.unitsAvailable }} | Requests: \${requests.size}")
                                Spacer(Modifier.height(12.dp))
                                Text("Starter screen wired to Room DAO. Extend with donor/stock/request Composables per README.md.")
                            }
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    description: 'Complete setup, Room DB schema, WhatsApp Intent docs, APK build instructions & disclaimer',
    content: `# Kabir Chaura Blood Bank — Android Studio Project (Kotlin + Compose + Room)

> **Disclaimer:** This application is a **student/demo project** and is **not** an official blood-bank service unless authorization is provided by the concerned organization.

## Project Structure
\`\`\`
KabirChauraBloodBank/
├── settings.gradle.kts
├── build.gradle.kts
├── gradle.properties
└── app/
    ├── build.gradle.kts
    └── src/main/
        ├── AndroidManifest.xml
        ├── res/
        │   ├── drawable/ic_blood_drop.xml
        │   └── values/{strings.xml, themes.xml}
        └── java/com/kabirchaura/bloodbank/
            ├── MainActivity.kt
            ├── data/model/Entities.kt
            ├── data/dao/BloodBankDao.kt
            ├── data/db/AppDatabase.kt
            ├── util/IntentHelpers.kt
            ├── util/SecurityUtil.kt
            └── ui/theme/Theme.kt
\`\`\`

## Setup Instructions
1. Extract \`KabirChauraBloodBank-Android.zip\`.
2. Open **Android Studio** (Koala / Ladybug or newer).
3. Select **File → Open** and choose the extracted folder.
4. Let Gradle sync (JDK 17, Android SDK 35, Min SDK 26 / Android 8.0+).
5. Connect an Android device or start an emulator and press **Run**.

## Build Debug APK
From the project root directory run:
\`\`\`bash
./gradlew assembleDebug
\`\`\`
On Windows PowerShell:
\`\`\`powershell
.\\gradlew.bat assembleDebug
\`\`\`
Generated APK location:
\`\`\`
app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## Database Information (Room / SQLite)
- **donors** — Registered donors (includes demo record **Jitendra Patel**, B+, age 21, 3 donations, \`15 December 2026\`, Eligible, clearly labeled \`DEMO DATA\`).
- **donations** — Donation entries linked to \`donors.id\`. \`recordDonationAndUpdateStock\` executes atomically via \`@Transaction\`.
- **blood_stock** — Live stock counts for all 8 blood groups (\`A+\`, \`A-\`, \`B+\`, \`B-\`, \`O+\`, \`O-\`, \`AB+\`, \`AB-\`).
- **blood_requests** — Hospital requests with status workflow (\`Pending\`, \`Approved\`, \`Rejected\`, \`Completed\`).
- **stock_transactions** — Audit log of every donation, manual update, and blood issue.

## WhatsApp & Call Integration
- **WhatsApp:** Uses official \`https://wa.me/91<number>?text=<encoded>\` deep-link via \`Intent.ACTION_VIEW\`. User always reviews and sends manually. Shows *"WhatsApp is not installed on this device."* if unavailable.
- **Phone Call:** Uses \`Intent.ACTION_DIAL\` (no \`CALL_PHONE\` permission required, never auto-places calls).

## Demo Login Credentials
- **Username:** \`admin\`
- **Password:** \`admin123\`
- *Change before any real deployment.*

## Known Limitations
- Student/demo starter project; does not connect to government e-RaktKosh or live hospital APIs.
- Offline-only SQLite storage (no cloud sync or multi-device auth).
- APK compilation requires local Android Studio / Android SDK (not available inside browser sandboxes).
`,
  },
];

export async function downloadAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('KabirChauraBloodBank');
  if (!root) return;
  for (const file of ANDROID_PROJECT_FILES) {
    root.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'KabirChauraBloodBank-Android.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
