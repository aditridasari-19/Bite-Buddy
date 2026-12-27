package com.bitebuddy.config;

import com.bitebuddy.entity.Category;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.Restaurant;
import com.bitebuddy.entity.User;
import com.bitebuddy.repository.CategoryRepository;
import com.bitebuddy.repository.FoodItemRepository;
import com.bitebuddy.repository.RestaurantRepository;
import com.bitebuddy.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

// Inserts sample demo data automatically the first time the app starts on an empty database.
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      CategoryRepository categoryRepository,
                      RestaurantRepository restaurantRepository,
                      FoodItemRepository foodItemRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedCategoriesAndMenu();
    }

    private void seedUsers() {
        if (userRepository.count() > 0) {
            return;
        }
        String hashedPassword = passwordEncoder.encode("student123");

        userRepository.save(new User(
                "Aarav Sharma",
                "aarav@college.edu",
                hashedPassword,
                "ABC Engineering College",
                "Hostel A",
                "Room 204, Hostel A, ABC Campus"
        ));

        userRepository.save(new User(
                "Diya Nair",
                "diya@college.edu",
                hashedPassword,
                "ABC Engineering College",
                "Hostel B",
                "Room 112, Hostel B, ABC Campus"
        ));

        userRepository.save(new User(
                "Rohan Verma",
                "rohan@college.edu",
                hashedPassword,
                "ABC Engineering College",
                "Sunrise PG",
                "Floor 2, Sunrise PG, Near Gate 2"
        ));
    }

    private void seedCategoriesAndMenu() {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category breakfast = categoryRepository.save(new Category("Breakfast", "🥞"));
        Category lunch = categoryRepository.save(new Category("Lunch", "🍛"));
        Category dinner = categoryRepository.save(new Category("Dinner", "🍲"));
        Category snacks = categoryRepository.save(new Category("Snacks", "🥪"));
        Category beverages = categoryRepository.save(new Category("Beverages", "☕"));
        Category midnight = categoryRepository.save(new Category("Midnight Meals", "🌙"));

        // Restaurant 1: Annapurna Mess & Tiffin
        Restaurant annapurna = createRestaurant(
                "Annapurna Mess & Tiffin",
                "North & South Indian",
                "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop",
                4.5, 25, "80", true, false,
                "12345678901234",
                "Sample demo kitchen license on file.",
                true,
                "Homestyle, budget-friendly meals for hostel students."
        );

        // Restaurant 2: Campus Biryani House
        Restaurant biryaniHouse = createRestaurant(
                "Campus Biryani House",
                "Biryani & Rolls",
                "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop",
                4.6, 30, "100", true, false,
                "23456789012345",
                "Sample demo kitchen license on file.",
                true,
                "Fragrant dum biryani and filling student combos."
        );

        // Restaurant 3: South Spice Express
        Restaurant southSpice = createRestaurant(
                "South Spice Express",
                "South Indian",
                "https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&auto=format&fit=crop",
                4.4, 20, "50", true, false,
                "34567890123456",
                "Sample demo kitchen license on file.",
                false,
                "Fresh idli, crispy dosa, and filter coffee all day."
        );

        // Restaurant 4: Night Owl 24/7 Canteen
        Restaurant nightOwl = createRestaurant(
                "Night Owl 24/7 Canteen",
                "Snacks, Noodles & Beverages",
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop",
                4.3, 20, "40", true, true,
                "45678901234567",
                "Sample demo kitchen license on file.",
                true,
                "Open 24/7 for exam-night snacks, burgers, tea, and fried rice."
        );

        // Restaurant 5: Green Bowl Cafe (Closed demo restaurant to test open/closed filtering)
        Restaurant greenBowl = createRestaurant(
                "Green Bowl Cafe",
                "Sandwiches & Healthy Bowls",
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop",
                4.2, 25, "60", false, false,
                "56789012345678",
                "Sample demo kitchen license on file.",
                true,
                "Currently closed — opens again at 9:00 AM."
        );

        // Annapurna items
        createFood(annapurna, lunch, "Veg Thali", "2 rotis, dal, seasonal sabzi, rice, and salad.", "90", "20", "Full Plate",
                "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop", true, true);
        createFood(annapurna, lunch, "Dal Rice Bowl", "Comforting yellow dal tadka served with steamed rice.", "60", "0", "Regular",
                "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop", true, false);
        createFood(annapurna, breakfast, "Aloo Paratha (2 pcs)", "Stuffed whole wheat parathas with curd and pickle.", "70", "10", "2 Pieces",
                "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop", true, true);
        createFood(annapurna, dinner, "Paneer Roti Combo", "Paneer butter masala with 3 soft rotis.", "130", "15", "Full Combo",
                "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop", true, false);

        // Biryani House items
        createFood(biryaniHouse, lunch, "Chicken Biryani", "Aromatic basmati rice cooked with spiced chicken and raita.", "140", "15", "Full Box",
                "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop", true, true);
        createFood(biryaniHouse, dinner, "Egg Biryani", "Flavorful masala rice topped with two boiled eggs.", "100", "0", "Full Box",
                "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop", true, false);
        createFood(biryaniHouse, dinner, "Veg Dum Biryani", "Mixed veggies layered in fragrant biryani rice.", "110", "0", "Full Box",
                "https://images.unsplash.com/photo-1642821373181-696a54913e93?w=600&auto=format&fit=crop", true, false);
        createFood(biryaniHouse, snacks, "Chicken Frankie Roll", "Spiced chicken wrapped in a warm flaky paratha.", "80", "0", "1 Roll",
                "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop", true, false);

        // South Spice items
        createFood(southSpice, breakfast, "Idli Sambar (3 pcs)", "Soft steamed idlis served with hot sambar and chutney.", "45", "0", "3 Pieces",
                "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop", true, false);
        createFood(southSpice, breakfast, "Masala Dosa", "Crispy rice crepe stuffed with spiced potato masala.", "65", "10", "1 Large Dosa",
                "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&auto=format&fit=crop", true, true);
        createFood(southSpice, snacks, "Plain Dosa", "Golden crispy dosa served with coconut chutney.", "50", "0", "1 Large Dosa",
                "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop", true, false);
        createFood(southSpice, beverages, "Filter Coffee", "Freshly brewed South Indian filter coffee.", "30", "0", "1 Cup",
                "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop", true, false);

        // Night Owl 24/7 items
        createFood(nightOwl, midnight, "Veg Fried Rice", "Wok-tossed rice with mixed veggies and soy garlic sauce.", "95", "10", "Full Plate",
                "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&auto=format&fit=crop", true, true);
        createFood(nightOwl, midnight, "Crispy Veg Burger", "Crunchy veg patty with lettuce, cheese, and house sauce.", "75", "0", "1 Burger",
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop", true, false);
        createFood(nightOwl, snacks, "Grilled Cheese Sandwich", "Toasted bread filled with melted cheese and herbs.", "55", "0", "2 Halves",
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop", true, false);
        createFood(nightOwl, midnight, "Masala Maggi Bowl", "Classic student Maggi cooked with onions and capsicum.", "45", "0", "1 Bowl",
                "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=600&auto=format&fit=crop", true, false);
        createFood(nightOwl, beverages, "Masala Tea", "Hot spiced chai brewed fresh for study nights.", "20", "0", "1 Cup",
                "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&auto=format&fit=crop", true, false);
        createFood(nightOwl, beverages, "Cold Coffee", "Chilled creamy cold coffee topped with cocoa.", "49", "0", "300 ml",
                "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&auto=format&fit=crop", true, false);

        // Green Bowl item (restaurant closed)
        createFood(greenBowl, snacks, "Paneer Club Sandwich", "Triple-layered toasted sandwich with fresh veggies.", "95", "0", "4 Pieces",
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop", false, false);
    }

    private Restaurant createRestaurant(String name, String cuisine, String imageUrl, Double rating,
                                        Integer eta, String minOrder, boolean open, boolean open24,
                                        String fssai, String hygieneNote, boolean tamperEvident, String desc) {
        Restaurant r = new Restaurant();
        r.setName(name);
        r.setCuisine(cuisine);
        r.setImageUrl(imageUrl);
        r.setRating(rating);
        r.setEstimatedDeliveryMinutes(eta);
        r.setMinimumOrderAmount(new BigDecimal(minOrder));
        r.setOpen(open);
        r.setOpen24Hours(open24);
        r.setFssaiLicense(fssai);
        r.setHygieneNote(hygieneNote);
        r.setTamperEvidentPackaging(tamperEvident);
        r.setDescription(desc);
        return restaurantRepository.save(r);
    }

    private void createFood(Restaurant restaurant, Category category, String name, String desc,
                            String price, String discount, String portion, String imageUrl,
                            boolean available, boolean special) {
        FoodItem item = new FoodItem();
        item.setRestaurant(restaurant);
        item.setCategory(category);
        item.setName(name);
        item.setDescription(desc);
        item.setPrice(new BigDecimal(price));
        item.setDailyDiscount(new BigDecimal(discount));
        item.setPortionSize(portion);
        item.setImageUrl(imageUrl);
        item.setAvailable(available);
        item.setSpecial(special);
        foodItemRepository.save(item);
    }
}
