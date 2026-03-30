import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  public type Status = {
    #pending;
    #sent;
    #approved;
    #rejected;
    #followUp;
  };

  public type AmcType = {
    #amc;
    #regular;
    #miscellaneous;
  };

  public type CustomerType = {
    #existing;
    #newCustomer;
  };

  public type EnquiryRecord = {
    eNo : Nat;
    eDate : Text;
    companyName : Text;
    yesNo : Bool;
    quotationFor : Text;
    tcfRequired : Bool;
    amcType : AmcType;
    customerType : CustomerType;
    qtnNo : Text;
    sampleDetails : Text;
    qtnAmtINR : Float;
    qtnDate : Text;
    kindAttnTo : Text;
    emailId : Text;
    contactDetails : Text;
    refCategory : Text;
    fuDetails : Text;
    kao : Text;
    place : Text;
    location : Text;
    feederName : Text;
    status : Status;
    createdAt : Int;
    updatedAt : Int;
  };

  public type PrintFormatRecord = {
    id : Nat;
    name : Text;
    columns : [Text];
    createdAt : Int;
  };

  public type EnquiryRemark = {
    enquiryNo : Nat;
    remark : Text;
    userName : Text;
    timestamp : Int;
    changedFields : [Text];
  };

  module EnquiryRecord {
    public func compare(record1 : EnquiryRecord, record2 : EnquiryRecord) : Order.Order {
      Nat.compare(record1.eNo, record2.eNo);
    };
  };

  module PrintFormatRecord {
    public func compare(record1 : PrintFormatRecord, record2 : PrintFormatRecord) : Order.Order {
      Nat.compare(record1.id, record2.id);
    };
  };

  var nextEnquiryNo = 1;
  var nextPrintFormatId = 1;

  let enquiries = Map.empty<Nat, EnquiryRecord>();
  let printFormats = Map.empty<Nat, PrintFormatRecord>();
  let enquiryRemarks = Map.empty<Nat, [EnquiryRemark]>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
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

  // Enquiry CRUD Operations

  public shared ({ caller }) func createEnquiry(enquiry : EnquiryRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create enquiries");
    };
    let enquiryNo = nextEnquiryNo;
    let newEnquiry : EnquiryRecord = {
      enquiry with
      eNo = enquiryNo;
      createdAt = getCurrentTime();
      updatedAt = getCurrentTime();
    };
    enquiries.add(enquiryNo, newEnquiry);
    nextEnquiryNo += 1;
    enquiryNo;
  };

  public shared ({ caller }) func updateEnquiry(enquiryNo : Nat, updatedEnquiry : EnquiryRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update enquiries");
    };
    switch (enquiries.get(enquiryNo)) {
      case (null) { Runtime.trap("Enquiry not found") };
      case (?existingEnquiry) {
        let newEnquiry : EnquiryRecord = {
          updatedEnquiry with
          eNo = enquiryNo;
          createdAt = existingEnquiry.createdAt;
          updatedAt = getCurrentTime();
        };
        enquiries.add(enquiryNo, newEnquiry);
      };
    };
  };

  public shared ({ caller }) func deleteEnquiry(enquiryNo : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete enquiries");
    };
    if (not enquiries.containsKey(enquiryNo)) {
      Runtime.trap("Enquiry not found");
    };
    enquiries.remove(enquiryNo);
  };

  public query ({ caller }) func getEnquiry(enquiryNo : Nat) : async ?EnquiryRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enquiries");
    };
    enquiries.get(enquiryNo);
  };

  public query ({ caller }) func getAllEnquiries() : async [EnquiryRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enquiries");
    };
    enquiries.values().toArray().sort();
  };

  // Print Format CRUD Operations

  public shared ({ caller }) func createPrintFormat(printFormat : PrintFormatRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create print formats");
    };
    let formatId = nextPrintFormatId;
    let newFormat : PrintFormatRecord = {
      printFormat with
      id = formatId;
      createdAt = getCurrentTime();
    };
    printFormats.add(formatId, newFormat);
    nextPrintFormatId += 1;
    formatId;
  };

  public shared ({ caller }) func updatePrintFormat(formatId : Nat, updatedFormat : PrintFormatRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update print formats");
    };
    switch (printFormats.get(formatId)) {
      case (null) { Runtime.trap("Print format not found") };
      case (?existingFormat) {
        let newFormat : PrintFormatRecord = {
          updatedFormat with id = formatId;
        };
        printFormats.add(formatId, newFormat);
      };
    };
  };

  public shared ({ caller }) func deletePrintFormat(formatId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete print formats");
    };
    if (not printFormats.containsKey(formatId)) {
      Runtime.trap("Print format not found");
    };
    printFormats.remove(formatId);
  };

  public query ({ caller }) func getPrintFormat(formatId : Nat) : async ?PrintFormatRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view print formats");
    };
    printFormats.get(formatId);
  };

  public query ({ caller }) func getAllPrintFormats() : async [PrintFormatRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view print formats");
    };
    printFormats.values().toArray().sort();
  };

  // Enquiry Remark Operations

  public shared ({ caller }) func addEnquiryRemark(
    enquiryNo : Nat,
    remark : Text,
    userName : Text,
    changedFields : [Text],
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add remarks");
    };
    if (not enquiries.containsKey(enquiryNo)) {
      Runtime.trap("Enquiry not found");
    };
    let newRemark : EnquiryRemark = {
      enquiryNo;
      remark;
      userName;
      timestamp = getCurrentTime();
      changedFields;
    };
    let currentRemarks = switch (enquiryRemarks.get(enquiryNo)) {
      case (null) { [newRemark] };
      case (?remarks) { remarks.concat([newRemark]) };
    };
    enquiryRemarks.add(enquiryNo, currentRemarks);
  };

  public query ({ caller }) func getEnquiryRemarks(enquiryNo : Nat) : async [EnquiryRemark] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view remarks");
    };
    switch (enquiryRemarks.get(enquiryNo)) {
      case (null) { [] };
      case (?remarks) { remarks };
    };
  };

  // Helper Functions

  func getCurrentTime() : Int {
    Time.now();
  };
};
