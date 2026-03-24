import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Int64 "mo:core/Int64";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module Habit {
    public func compare(habit1 : Habit, habit2 : Habit) : Order.Order {
      Text.compare(habit1.id, habit2.id);
    };
  };

  type Habit = {
    id : Text;
    name : Text;
    color : Text;
    icon : Text;
    createdAt : Int;
    ownerId : Principal;
  };

  public type StreakInfo = {
    habitName : Text;
    streak : Nat;
    completedToday : Bool;
  };

  public type UserProfile = {
    name : Text;
  };

  let habits = Map.empty<Text, Habit>();
  let completions = Map.empty<Text, Set.Set<Text>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func assertHabitOwner(habitId : Text, principal : Principal) {
    switch (habits.get(habitId)) {
      case (null) { Runtime.trap("Habit not found. ") };
      case (?habit) {
        if (habit.ownerId != principal) { Runtime.trap("Not authorized. ") };
      };
    };
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Habit CRUD Operations
  public shared ({ caller }) func createHabit(name : Text, color : Text, icon : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create habits");
    };
    if (name.size() > 50) { Runtime.trap("Habit name too long") };
    let id = caller.toText() # "-" # name;
    let habit : Habit = {
      id;
      name;
      color;
      icon;
      createdAt = Time.now();
      ownerId = caller;
    };
    habits.add(id, habit);
    completions.add(id, Set.empty<Text>());
    id;
  };

  public query ({ caller }) func getHabit(habitId : Text) : async Habit {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits");
    };
    switch (habits.get(habitId)) {
      case (null) { Runtime.trap("Habit not found. ") };
      case (?habit) {
        if (habit.ownerId != caller) {
          Runtime.trap("Unauthorized: Can only view your own habits");
        };
        habit;
      };
    };
  };

  public shared ({ caller }) func updateHabit(habit : Habit) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update habits");
    };
    assertHabitOwner(habit.id, caller);
    switch (habits.get(habit.id)) {
      case (null) { Runtime.trap("Habit not found. ") };
      case (?existing) {
        habits.add(habit.id, { habit with ownerId = existing.ownerId });
      };
    };
  };

  public shared ({ caller }) func deleteHabit(habitId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete habits");
    };
    assertHabitOwner(habitId, caller);
    habits.remove(habitId);
    completions.remove(habitId);
  };

  // Completion Operations
  public shared ({ caller }) func toggleCompletion(habitId : Text, date : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle completions");
    };
    assertHabitOwner(habitId, caller);
    switch (completions.get(habitId)) {
      case (null) { Runtime.trap("Habit not found. ") };
      case (?existing) {
        if (existing.contains(date)) {
          existing.remove(date);
          false;
        } else {
          existing.add(date);
          true;
        };
      };
    };
  };

  public query ({ caller }) func getCompletions(habitId : Text) : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view completions");
    };
    assertHabitOwner(habitId, caller);
    switch (completions.get(habitId)) {
      case (?dates) { dates.toArray() };
      case (null) { [] };
    };
  };

  // Query Operations
  public query ({ caller }) func getHabits() : async [Habit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits");
    };
    habits.values().filter(func(habit : Habit) : Bool {
      habit.ownerId == caller;
    }).toArray().sort();
  };

  public query ({ caller }) func getCompletionsForDate(date : Text) : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view completions");
    };
    completions.entries().filterMap(func(habitId, dates) {
      switch (habits.get(habitId)) {
        case (?habit) {
          if (habit.ownerId == caller and dates.contains(date)) {
            ?habitId;
          } else {
            null;
          };
        };
        case (null) { null };
      };
    }).toArray();
  };
};
