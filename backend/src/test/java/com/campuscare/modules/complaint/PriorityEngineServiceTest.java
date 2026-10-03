package com.campuscare.modules.complaint;

import com.campuscare.modules.complaint.domain.ComplaintPriority;
import com.campuscare.modules.complaint.domain.ComplaintType;
import com.campuscare.modules.complaint.service.PriorityEngineService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PriorityEngineServiceTest {

    private PriorityEngineService priorityEngineService;

    @BeforeEach
    void setUp() {
        priorityEngineService = new PriorityEngineService();
    }

    @Test
    @DisplayName("Should flag fire, short circuit, or ragging keywords as URGENT")
    void calculatePriority_UrgentKeywords() {
        ComplaintPriority p1 = priorityEngineService.calculatePriority(
                "Spark from switchboard in lab", "There is a short circuit risk", "ELECTRICITY", ComplaintType.NORMAL_COMPLAINT
        );
        assertThat(p1).isEqualTo(ComplaintPriority.URGENT);

        ComplaintPriority p2 = priorityEngineService.calculatePriority(
                "Ragging incident outside hostel", "Senior students harassing freshers", "SECURITY", ComplaintType.ANONYMOUS_COMPLAINT
        );
        assertThat(p2).isEqualTo(ComplaintPriority.URGENT);
    }

    @Test
    @DisplayName("Should flag security category or water/power outage as HIGH")
    void calculatePriority_HighPriority() {
        ComplaintPriority p1 = priorityEngineService.calculatePriority(
                "Main gate lock issue", "Security guard absent", "SECURITY", ComplaintType.NORMAL_COMPLAINT
        );
        assertThat(p1).isEqualTo(ComplaintPriority.HIGH);

        ComplaintPriority p2 = priorityEngineService.calculatePriority(
                "No water on 3rd floor", "Taps are completely dry", "WATER", ComplaintType.NORMAL_COMPLAINT
        );
        assertThat(p2).isEqualTo(ComplaintPriority.HIGH);
    }

    @Test
    @DisplayName("Should classify suggestions as LOW priority")
    void calculatePriority_Suggestion_Low() {
        ComplaintPriority p = priorityEngineService.calculatePriority(
                "Add more books to library", "Requesting more copies of Operating Systems", "LIBRARY", ComplaintType.SUGGESTION
        );
        assertThat(p).isEqualTo(ComplaintPriority.LOW);
    }

    @Test
    @DisplayName("Should default regular issues to MEDIUM")
    void calculatePriority_Default_Medium() {
        ComplaintPriority p = priorityEngineService.calculatePriority(
                "Projector display flickering", "HDMI connection loose in Room 204", "CLASSROOM", ComplaintType.NORMAL_COMPLAINT
        );
        assertThat(p).isEqualTo(ComplaintPriority.MEDIUM);
    }
}
